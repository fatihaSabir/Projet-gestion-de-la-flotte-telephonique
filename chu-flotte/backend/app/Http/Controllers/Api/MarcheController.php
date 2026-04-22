<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Marche;
use Illuminate\Http\Request;

class MarcheController extends Controller {
    public function index() { return response()->json(Marche::withCount('telephones')->orderBy('annee','desc')->get()); }
    public function store(Request $r) {
        $d = $r->validate(['numero'=>'required|string|max:50','annee'=>'required|integer|min:2000|max:2099','description'=>'nullable|string']);
        return response()->json(Marche::create($d), 201);
    }
    public function show(Marche $marche) { return response()->json($marche->load('bonsCommande')); }
    public function update(Request $r, Marche $marche) {
        $d = $r->validate(['numero'=>'required|string|max:50','annee'=>'required|integer','description'=>'nullable|string']);
        $marche->update($d); return response()->json($marche);
    }
    public function destroy(Marche $marche) { $marche->delete(); return response()->json(['message'=>'Supprimé.']); }
    public function telephones(Marche $marche) { return response()->json($marche->telephones()->with('affectationActuelle')->get()); }
}
