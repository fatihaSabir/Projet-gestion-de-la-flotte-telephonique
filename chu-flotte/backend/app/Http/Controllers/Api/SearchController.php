<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Affectation;
use App\Models\LigneTelephone;
use App\Models\Telephone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SearchController extends Controller
{
    /**
     * Recherche par nom de bénéficiaire (employé)
     * → retourne tous ses postes, dates, types de téléphone
     */
    public function parEmploye(Request $request)
    {
        $request->validate(['q' => 'required|string|min:2']);
        $q = $request->q;

        $affectations = Affectation::with([
            'ligneTelephone',
            'telephone',
            'service.division.structure',
        ])
        ->where('nom_beneficiaire', 'like', "%{$q}%")
        ->orderBy('date_debut', 'desc')
        ->get()
        ->map(function ($a) {
            return [
                'id'               => $a->id,
                'nom_beneficiaire' => $a->nom_beneficiaire,
                'fonction'         => $a->fonction,
                'numero_ligne'     => $a->ligneTelephone->numero ?? '—',
                'marque_telephone' => $a->telephone ? $a->telephone->marque . ' ' . $a->telephone->modele : '—',
                'type_telephone'   => $a->telephone->type ?? '—',
                'service'          => $a->service->nom ?? '—',
                'division'         => $a->service->division->nom ?? '—',
                'structure'        => $a->service->division->structure->nom ?? '—',
                'structure_abr'    => $a->service->division->structure->abreviation ?? '—',
                'date_debut'       => $a->date_debut,
                'date_fin'         => $a->date_fin ?? null,
                'statut'           => $a->statut,
                'auteur_modif'     => $a->auteur_modif,
            ];
        });

        // Grouper par bénéficiaire
        $grouped = $affectations->groupBy('nom_beneficiaire')->map(function ($items, $nom) {
            return [
                'nom_beneficiaire' => $nom,
                'total_postes'     => $items->count(),
                'poste_actuel'     => $items->firstWhere('statut', 'Active'),
                'historique'       => $items->values(),
            ];
        })->values();

        return response()->json([
            'query'      => $q,
            'resultats'  => $grouped,
            'total'      => $grouped->count(),
        ]);
    }

    /**
     * Historique complet d'un numéro de téléphone
     * → tous les employés, années, types de téléphone
     */
    public function parNumero(Request $request)
    {
        $request->validate(['numero' => 'required|string']);
        $numero = $request->numero;

        // Chercher la ligne téléphonique
        $ligne = LigneTelephone::where('numero', 'like', "%{$numero}%")->first();

        if (!$ligne) {
            return response()->json([
                'query'   => $numero,
                'ligne'   => null,
                'message' => 'Aucune ligne trouvée pour ce numéro.',
            ], 404);
        }

        $historique = Affectation::with([
            'telephone',
            'service.division.structure',
        ])
        ->where('ligne_telephone_id', $ligne->id)
        ->orderBy('date_debut', 'desc')
        ->get()
        ->map(function ($a) {
            return [
                'id'               => $a->id,
                'nom_beneficiaire' => $a->nom_beneficiaire,
                'fonction'         => $a->fonction,
                'marque_telephone' => $a->telephone ? $a->telephone->marque . ' ' . $a->telephone->modele : '—',
                'type_telephone'   => $a->telephone->type ?? '—',
                'imei'             => $a->telephone->imei ?? '—',
                'service'          => $a->service->nom ?? '—',
                'structure'        => $a->service->division->structure->nom ?? '—',
                'structure_abr'    => $a->service->division->structure->abreviation ?? '—',
                'date_debut'       => $a->date_debut,
                'date_fin'         => $a->date_fin ?? null,
                'annee_utilisation'=> $a->date_debut ? substr($a->date_debut, 0, 4) : '—',
                'statut'           => $a->statut,
            ];
        });

        $beneficiaireActuel = $historique->firstWhere('statut', 'Active');

        return response()->json([
            'query'              => $numero,
            'ligne'              => [
                'id'             => $ligne->id,
                'numero'         => $ligne->numero,
                'forfait'        => $ligne->forfait,
                'type_tel'       => $ligne->type_tel,
                'nature_forfait' => $ligne->nature_forfait,
                'statut'         => $ligne->statut,
            ],
            'beneficiaire_actuel' => $beneficiaireActuel,
            'historique'          => $historique->values(),
            'total_utilisateurs'  => $historique->pluck('nom_beneficiaire')->unique()->count(),
        ]);
    }

    /**
     * Transfert de numéro : Personne X → Personne Y
     * → clôture l'affectation existante et crée la nouvelle
     */
    public function transfererNumero(Request $request)
    {
        $request->validate([
            'ligne_telephone_id'      => 'required|exists:lignes_telephone,id',
            'nouveau_beneficiaire'    => 'required|string|max:200',
            'nouvelle_fonction'       => 'nullable|string|max:200',
            'nouveau_service_id'      => 'required|exists:services,id',
            'date_transfert'          => 'required|date',
        ]);

        \DB::beginTransaction();
        try {
            $admin = \Tymon\JWTAuth\Facades\JWTAuth::parseToken()->authenticate();
            $auteur = $admin->nom . ' ' . $admin->prenom;

            // Clôturer l'affectation active actuelle
            $ancienne = Affectation::where('ligne_telephone_id', $request->ligne_telephone_id)
                ->where('statut', 'Active')
                ->first();

            $ancienBeneficiaire = $ancienne ? $ancienne->nom_beneficiaire : 'Inconnu';

            if ($ancienne) {
                $ancienne->update([
                    'statut'       => 'Cloturee',
                    'date_fin'     => $request->date_transfert,
                    'auteur_modif' => $auteur,
                ]);
            }

            // Créer la nouvelle affectation
            $nouvelle = Affectation::create([
                'ligne_telephone_id' => $request->ligne_telephone_id,
                'telephone_id'       => $ancienne->telephone_id ?? null,
                'service_id'         => $request->nouveau_service_id,
                'nom_beneficiaire'   => $request->nouveau_beneficiaire,
                'fonction'           => $request->nouvelle_fonction,
                'date_debut'         => $request->date_transfert,
                'statut'             => 'Active',
                'auteur_modif'       => $auteur,
            ]);

            \DB::commit();

            return response()->json([
                'message'            => "Numéro transféré de « {$ancienBeneficiaire} » vers « {$request->nouveau_beneficiaire} ».",
                'ancienne_affectation' => $ancienne,
                'nouvelle_affectation' => $nouvelle->load('service.division.structure'),
            ], 201);
        } catch (\Exception $e) {
            \DB::rollBack();
            return response()->json(['message' => 'Erreur : ' . $e->getMessage()], 500);
        }
    }
}

