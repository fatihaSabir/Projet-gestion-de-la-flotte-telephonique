<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Marche;
use App\Models\Structure;
use App\Models\Service;
use App\Models\Affectation;
use App\Models\LigneTelephone;
use App\Models\Telephone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatistiquesController extends Controller
{
    /**
     * Statistiques globales du dashboard avec filtres
     * Filtre par structure_id et/ou service_id
     */
    public function dashboard(Request $request)
    {
        $structureId = $request->get('structure_id');
        $serviceId   = $request->get('service_id');

        // Base query affectations actives
        $query = Affectation::query()->where('statut', 'Active');

        if ($serviceId) {
            $query->where('service_id', $serviceId);
        } elseif ($structureId) {
            $query->whereHas('service.division', fn($q) =>
                $q->where('structure_id', $structureId)
            );
        }

        $totalAffectationsActives = $query->count();
        $totalBeneficiaires = $query->distinct('nom_beneficiaire')->count('nom_beneficiaire');

        // Total lignes selon filtre
        $lignesQuery = LigneTelephone::query();
        if ($serviceId || $structureId) {
            $lignesQuery->whereHas('affectationActuelle', function ($q) use ($serviceId, $structureId) {
                if ($serviceId) $q->where('service_id', $serviceId);
                elseif ($structureId) $q->whereHas('service.division', fn($sq) => $sq->where('structure_id', $structureId));
            });
        }
        $totalLignes = $lignesQuery->count();

        // Répartition par service
        $parService = DB::table('affectations')
            ->join('services', 'affectations.service_id', '=', 'services.id')
            ->join('divisions', 'services.division_id', '=', 'divisions.id')
            ->join('structures', 'divisions.structure_id', '=', 'structures.id')
            ->where('affectations.statut', 'Active')
            ->when($serviceId, fn($q) => $q->where('services.id', $serviceId))
            ->when($structureId && !$serviceId, fn($q) => $q->where('structures.id', $structureId))
            ->select(
                'services.nom as service',
                'structures.nom as structure',
                'structures.abreviation as abr',
                DB::raw('count(*) as total_affectations')
            )
            ->groupBy('services.id', 'services.nom', 'structures.nom', 'structures.abreviation')
            ->orderBy('total_affectations', 'desc')
            ->get();

        // Répartition par structure
        $parStructure = DB::table('affectations')
            ->join('services', 'affectations.service_id', '=', 'services.id')
            ->join('divisions', 'services.division_id', '=', 'divisions.id')
            ->join('structures', 'divisions.structure_id', '=', 'structures.id')
            ->where('affectations.statut', 'Active')
            ->select(
                'structures.id',
                'structures.nom',
                'structures.abreviation',
                'structures.type',
                DB::raw('count(*) as total')
            )
            ->groupBy('structures.id', 'structures.nom', 'structures.abreviation', 'structures.type')
            ->orderBy('total', 'desc')
            ->get();

        return response()->json([
            'filtres_appliques' => ['structure_id' => $structureId, 'service_id' => $serviceId],
            'indicateurs' => [
                'total_lignes'              => $totalLignes,
                'total_affectations_actives'=> $totalAffectationsActives,
                'total_beneficiaires'       => $totalBeneficiaires,
            ],
            'par_service'   => $parService,
            'par_structure' => $parStructure,
        ]);
    }

    /**
     * Statistiques détaillées d'un marché
     * → liste des personnes, numéros, répartition par marque
     */
    public function parMarche(Request $request, $marcheId)
    {
        $marche = Marche::findOrFail($marcheId);

        // Tous les téléphones de ce marché
        $telephones = Telephone::where('marche_id', $marcheId)
            ->with(['affectationActuelle.service.division.structure', 'bonCommande'])
            ->get();

        // Répartition par marque
        $parMarque = $telephones->groupBy('marque')->map(fn($g, $marque) => [
            'marque' => $marque,
            'total'  => $g->count(),
        ])->values();

        // Liste des personnes concernées
        $personnes = Affectation::whereIn('telephone_id', $telephones->pluck('id'))
            ->with(['ligneTelephone', 'telephone', 'service.division.structure'])
            ->orderBy('statut')
            ->orderBy('date_debut', 'desc')
            ->get()
            ->map(fn($a) => [
                'nom_beneficiaire' => $a->nom_beneficiaire,
                'fonction'         => $a->fonction,
                'numero_ligne'     => $a->ligneTelephone->numero ?? '—',
                'marque'           => $a->telephone ? $a->telephone->marque . ' ' . $a->telephone->modele : '—',
                'type'             => $a->telephone->type ?? '—',
                'service'          => $a->service->nom ?? '—',
                'structure'        => $a->service->division->structure->nom ?? '—',
                'date_debut'       => $a->date_debut,
                'date_fin'         => $a->date_fin,
                'statut'           => $a->statut,
            ]);

        // Numéros de lignes liés
        $numeros = $telephones->map(fn($t) => [
            'id'                => $t->id,
            'numero'            => $t->numero,
            'marque'            => $t->marque,
            'modele'            => $t->modele,
            'type'              => $t->type,
            'statut'            => $t->statut,
            'bon_commande'      => $t->bonCommande ? $t->bonCommande->numero . '/' . $t->bonCommande->annee : '—',
            'numero_prestation' => $t->numero_prestation ?? '—',
            'affecte_a'         => $t->affectationActuelle ? $t->affectationActuelle->nom_beneficiaire : 'Non affecté',
        ]);

        return response()->json([
            'marche'         => [
                'id'          => $marche->id,
                'numero'      => $marche->numero,
                'annee'       => $marche->annee,
                'description' => $marche->description,
            ],
            'total_telephones' => $telephones->count(),
            'total_personnes'  => $personnes->pluck('nom_beneficiaire')->unique()->count(),
            'par_marque'       => $parMarque,
            'personnes'        => $personnes->values(),
            'telephones'       => $numeros->values(),
        ]);
    }

    /**
     * Filtres avancés sur les téléphones
     * → par bon de commande, numéro de marché, marque
     */
    public function filtresAvances(Request $request)
    {
        $query = Telephone::with([
            'marche', 'bonCommande',
            'affectationActuelle.service.division.structure',
        ]);

        if ($request->filled('marche_numero')) {
            $query->whereHas('marche', fn($q) =>
                $q->where('numero', 'like', '%' . $request->marche_numero . '%')
            );
        }
        if ($request->filled('bon_commande_numero')) {
            $query->whereHas('bonCommande', fn($q) =>
                $q->where('numero', 'like', '%' . $request->bon_commande_numero . '%')
            );
        }
        if ($request->filled('marque')) {
            $query->where('marque', 'like', '%' . $request->marque . '%');
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('statut')) {
            $query->where('statut', $request->statut);
        }

        $telephones = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json($telephones);
    }
}