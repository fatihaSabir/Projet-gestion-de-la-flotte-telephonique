<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\BonCommande;
use Illuminate\Http\Request;

class BonCommandeController extends Controller {
    public function index(Request $r) {
        $q = BonCommande::with('marche')->withCount('telephones');
        if ($r->filled('marche_id')) $q->where('marche_id', $r->marche_id);
        return response()->json($q->orderBy('annee','desc')->get());
    }
    public function store(Request $r) {
        $d = $r->validate(['numero'=>'required|string|max:50','annee'=>'required|integer','marche_id'=>'nullable|exists:marches,id','numero_prestation'=>'nullable|string|max:100']);
        return response()->json(BonCommande::create($d), 201);
    }
    public function show(BonCommande $bonCommande) { return response()->json($bonCommande->load('marche')); }
    public function update(Request $r, BonCommande $bonCommande) {
        $d = $r->validate(['numero'=>'required|string|max:50','annee'=>'required|integer','marche_id'=>'nullable|exists:marches,id','numero_prestation'=>'nullable|string|max:100']);
        $bonCommande->update($d); return response()->json($bonCommande);
    }
    public function destroy(BonCommande $bonCommande) { $bonCommande->delete(); return response()->json(['message'=>'Supprimé.']); }
    public function telephones(BonCommande $bonCommande) { return response()->json($bonCommande->telephones()->with('affectationActuelle')->get()); }
}
