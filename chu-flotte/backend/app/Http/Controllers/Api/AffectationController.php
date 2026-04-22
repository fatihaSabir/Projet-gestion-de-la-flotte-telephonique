<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Affectation;
use App\Models\LigneTelephone;
use App\Models\Telephone;
use App\Models\Stock;
use App\Models\Alerte;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\Facades\JWTAuth;

class AffectationController extends Controller
{
    public function index(Request $request)
    {
        $query = Affectation::with([
            'ligneTelephone', 'telephone',
            'service.division.structure',
        ]);

        if ($request->filled('statut'))      $query->where('statut', $request->statut);
        if ($request->filled('service_id'))  $query->where('service_id', $request->service_id);
        if ($request->filled('structure_id')) {
            $query->whereHas('service.division.structure', fn($q) =>
                $q->where('id', $request->structure_id));
        }
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn($q) => $q
                ->where('nom_beneficiaire', 'like', "%$s%")
                ->orWhereHas('ligneTelephone', fn($qq) =>
                    $qq->where('numero', 'like', "%$s%"))
            );
        }

        $affectations = $query->orderBy('date_debut', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($affectations);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'ligne_telephone_id' => 'required|exists:lignes_telephone,id',
            'telephone_id'       => 'nullable|exists:telephones,id',
            'service_id'         => 'required|exists:services,id',
            'nom_beneficiaire'   => 'required|string|max:200',
            'fonction'           => 'nullable|string|max:200',
            'date_debut'         => 'required|date',
        ]);

        DB::beginTransaction();
        try {
            // Clôturer affectation précédente si existante
            Affectation::where('ligne_telephone_id', $validated['ligne_telephone_id'])
                ->where('statut', 'Active')
                ->update(['statut' => 'Cloturee', 'date_fin' => now()]);

            $admin = JWTAuth::parseToken()->authenticate();
            $validated['statut']        = 'Active';
            $validated['auteur_modif']  = $admin->nom . ' ' . $admin->prenom;

            $affectation = Affectation::create($validated);

            // Mettre à jour statut ligne
            LigneTelephone::find($validated['ligne_telephone_id'])
                ->update(['statut' => 'Affectee']);

            // Mettre à jour statut téléphone
            if (!empty($validated['telephone_id'])) {
                Telephone::find($validated['telephone_id'])
                    ->update(['statut' => 'Affecte']);
                // Sortie de stock
                Stock::create([
                    'telephone_id' => $validated['telephone_id'],
                    'quantite'     => 1,
                    'type'         => 'Sortie',
                    'motif'        => 'Affectation #' . $affectation->id,
                ]);
            }

            DB::commit();
            return response()->json($affectation->load([
                'ligneTelephone', 'telephone', 'service.division.structure',
            ]), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function show(Affectation $affectation)
    {
        return response()->json($affectation->load([
            'ligneTelephone', 'telephone', 'service.division.structure',
        ]));
    }

    public function update(Request $request, Affectation $affectation)
    {
        $validated = $request->validate([
            'nom_beneficiaire' => 'required|string|max:200',
            'fonction'         => 'nullable|string|max:200',
            'service_id'       => 'required|exists:services,id',
            'date_debut'       => 'required|date',
        ]);

        $admin = JWTAuth::parseToken()->authenticate();
        $validated['auteur_modif'] = $admin->nom . ' ' . $admin->prenom;

        $affectation->update($validated);
        return response()->json($affectation->load([
            'ligneTelephone', 'telephone', 'service.division.structure',
        ]));
    }

    public function cloturer(Request $request, Affectation $affectation)
    {
        if ($affectation->statut === 'Cloturee') {
            return response()->json(['message' => 'Affectation déjà clôturée.'], 422);
        }

        DB::beginTransaction();
        try {
            $admin = JWTAuth::parseToken()->authenticate();
            $affectation->update([
                'statut'       => 'Cloturee',
                'date_fin'     => $request->get('date_fin', now()),
                'auteur_modif' => $admin->nom . ' ' . $admin->prenom,
            ]);

            // Remettre ligne disponible
            $affectation->ligneTelephone->update(['statut' => 'Disponible']);

            // Remettre téléphone disponible
            if ($affectation->telephone_id) {
                $affectation->telephone->update(['statut' => 'Disponible']);
                Stock::create([
                    'telephone_id' => $affectation->telephone_id,
                    'quantite'     => 1,
                    'type'         => 'Entree',
                    'motif'        => 'Retour - Clôture affectation #' . $affectation->id,
                ]);
            }

            DB::commit();
            return response()->json(['message' => 'Affectation clôturée.', 'affectation' => $affectation]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function destroy(Affectation $affectation)
    {
        if ($affectation->statut === 'Active') {
            return response()->json(['message' => 'Clôturez l\'affectation avant de la supprimer.'], 422);
        }
        $affectation->delete();
        return response()->json(['message' => 'Affectation supprimée.']);
    }

    public function export()
    {
        $affectations = Affectation::with([
            'ligneTelephone', 'telephone', 'service.division.structure',
        ])->orderBy('date_debut', 'desc')->get();
        return response()->json($affectations);
    }
}
