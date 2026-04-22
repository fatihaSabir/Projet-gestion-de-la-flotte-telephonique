<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Telephone;
use App\Models\Stock;
use App\Models\Alerte;
use Illuminate\Http\Request;

class TelephoneController extends Controller
{
    public function index(Request $request)
    {
        $query = Telephone::with(['marche', 'bonCommande', 'piecesJointes',
            'affectationActuelle.service.division.structure']);

        if ($request->filled('marque'))       $query->where('marque', 'like', "%{$request->marque}%");
        if ($request->filled('type'))         $query->where('type', $request->type);
        if ($request->filled('statut'))       $query->where('statut', $request->statut);
        if ($request->filled('marche_id'))    $query->where('marche_id', $request->marche_id);
        if ($request->filled('bon_commande_id')) $query->where('bon_commande_id', $request->bon_commande_id);
        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('numero', 'like', "%$s%")
                  ->orWhere('imei', 'like', "%$s%")
                  ->orWhere('marque', 'like', "%$s%")
                  ->orWhere('modele', 'like', "%$s%");
            });
        }

        $telephones = $query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));
        return response()->json($telephones);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'numero'           => 'required|string|unique:telephones,numero',
            'imei'             => 'nullable|string|unique:telephones,imei',
            'numero_serie'     => 'nullable|string',
            'marque'           => 'required|string|max:100',
            'modele'           => 'required|string|max:100',
            'type'             => 'required|in:Smart,Simple',
            'marche_id'        => 'nullable|exists:marches,id',
            'bon_commande_id'  => 'nullable|exists:bons_commande,id',
            'numero_prestation'=> 'nullable|string|max:100',
            'statut'           => 'nullable|in:Disponible,Affecte,Stock,Reforme',
        ]);

        $validated['statut'] = $validated['statut'] ?? 'Disponible';
        $telephone = Telephone::create($validated);

        // Ajouter au stock si disponible
        if ($validated['statut'] === 'Disponible') {
            Stock::create([
                'telephone_id' => $telephone->id,
                'quantite'     => 1,
                'type'         => 'Entree',
                'motif'        => 'Enregistrement initial',
            ]);
        }

        return response()->json($telephone->load(['marche', 'bonCommande']), 201);
    }

    public function show(Telephone $telephone)
    {
        return response()->json($telephone->load([
            'marche', 'bonCommande', 'piecesJointes',
            'affectationActuelle.service.division.structure',
            'affectations.service.division.structure',
        ]));
    }

    public function update(Request $request, Telephone $telephone)
    {
        $validated = $request->validate([
            'numero'            => 'required|string|unique:telephones,numero,' . $telephone->id,
            'imei'              => 'nullable|string|unique:telephones,imei,' . $telephone->id,
            'numero_serie'      => 'nullable|string',
            'marque'            => 'required|string|max:100',
            'modele'            => 'required|string|max:100',
            'type'              => 'required|in:Smart,Simple',
            'marche_id'         => 'nullable|exists:marches,id',
            'bon_commande_id'   => 'nullable|exists:bons_commande,id',
            'numero_prestation' => 'nullable|string|max:100',
            'statut'            => 'nullable|in:Disponible,Affecte,Stock,Reforme',
        ]);
        $telephone->update($validated);
        return response()->json($telephone->load(['marche', 'bonCommande']));
    }

    public function destroy(Telephone $telephone)
    {
        if ($telephone->affectations()->where('statut', 'Active')->exists()) {
            return response()->json(['message' => 'Impossible de supprimer un téléphone avec une affectation active.'], 422);
        }
        $telephone->delete();
        return response()->json(['message' => 'Téléphone supprimé.']);
    }

    public function disponibles()
    {
        $telephones = Telephone::where('statut', 'Disponible')
            ->select('id', 'numero', 'marque', 'modele', 'type')
            ->get();
        return response()->json($telephones);
    }

    public function historique(Telephone $telephone)
    {
        $historique = $telephone->affectations()
            ->with(['service.division.structure'])
            ->orderBy('date_debut', 'desc')
            ->get();
        return response()->json($historique);
    }

    public function search(Request $request)
    {
        $s = $request->get('q', '');
        $telephones = Telephone::with(['affectationActuelle.service.division.structure'])
            ->where('numero', 'like', "%$s%")
            ->orWhere('imei', 'like', "%$s%")
            ->limit(10)->get();
        return response()->json($telephones);
    }

    public function export()
    {
        $telephones = Telephone::with(['marche', 'bonCommande',
            'affectationActuelle.service.division.structure'])->get();
        return response()->json($telephones);
    }
}
