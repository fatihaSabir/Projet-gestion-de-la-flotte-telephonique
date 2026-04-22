<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\LigneTelephone;
use Illuminate\Http\Request;

class LigneTelephoneController extends Controller {
    public function index(Request $r) {
        $q = LigneTelephone::with(['affectationActuelle.service.division.structure']);
        if ($r->filled('statut'))   $q->where('statut', $r->statut);
        if ($r->filled('forfait'))  $q->where('forfait', $r->forfait);
        if ($r->filled('type_tel')) $q->where('type_tel', $r->type_tel);
        if ($r->filled('structure_id')) $q->whereHas('affectationActuelle.service.division.structure', fn($sq) => $sq->where('id', $r->structure_id));
        if ($r->filled('search')) {
            $s = $r->search;
            $q->where(fn($sq) => $sq->where('numero','like',"%$s%")->orWhere('nom_beneficiaire_actuel','like',"%$s%"));
        }
        return response()->json($q->orderBy('created_at','desc')->paginate($r->get('per_page',15)));
    }
    public function store(Request $r) {
        $d = $r->validate([
            'numero'=>'required|string|unique:lignes_telephone,numero',
            'forfait'=>'required|string|max:50',
            'type_tel'=>'required|in:Smart,Simple',
            'nature_forfait'=>'required|string|max:100',
            'statut'=>'nullable|in:Disponible,Affectee',
        ]);
        $d['statut'] = $d['statut'] ?? 'Disponible';
        return response()->json(LigneTelephone::create($d), 201);
    }
    public function show(LigneTelephone $ligne) {
        return response()->json($ligne->load(['affectationActuelle.service.division.structure','affectations.service.division.structure']));
    }
    public function update(Request $r, LigneTelephone $ligne) {
        $d = $r->validate([
            'numero'=>'required|string|unique:lignes_telephone,numero,'.$ligne->id,
            'forfait'=>'required|string|max:50',
            'type_tel'=>'required|in:Smart,Simple',
            'nature_forfait'=>'required|string|max:100',
        ]);
        $ligne->update($d); return response()->json($ligne);
    }
    public function destroy(LigneTelephone $ligne) {
        if ($ligne->affectations()->where('statut','Active')->exists()) return response()->json(['message'=>'Ligne active, impossible de supprimer.'],422);
        $ligne->delete(); return response()->json(['message'=>'Supprimé.']);
    }
    public function historique(LigneTelephone $ligne) {
        return response()->json($ligne->affectations()->with('service.division.structure')->orderBy('date_debut','desc')->get());
    }
    public function search(Request $r) {
        $s = $r->get('q','');
        return response()->json(LigneTelephone::where('numero','like',"%$s%")->limit(10)->get());
    }
}
