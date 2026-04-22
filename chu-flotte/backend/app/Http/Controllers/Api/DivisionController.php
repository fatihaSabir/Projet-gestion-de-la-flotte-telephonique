<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Division;
use Illuminate\Http\Request;

class DivisionController extends Controller {
    public function index(Request $r) {
        $q = Division::with('structure');
        if ($r->filled('structure_id')) $q->where('structure_id', $r->structure_id);
        return response()->json($q->get());
    }
    public function store(Request $r) {
        $d = $r->validate(['nom'=>'required|string|max:200','structure_id'=>'required|exists:structures,id']);
        return response()->json(Division::create($d), 201);
    }
    public function show(Division $division) { return response()->json($division->load(['structure','services'])); }
    public function update(Request $r, Division $division) {
        $d = $r->validate(['nom'=>'required|string|max:200','structure_id'=>'required|exists:structures,id']);
        $division->update($d); return response()->json($division);
    }
    public function destroy(Division $division) { $division->delete(); return response()->json(['message'=>'Supprimé.']); }
    public function services(Division $division) { return response()->json($division->services); }
}
