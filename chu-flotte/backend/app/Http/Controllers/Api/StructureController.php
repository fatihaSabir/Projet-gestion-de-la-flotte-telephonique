<?php
// StructureController.php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Structure;
use Illuminate\Http\Request;

class StructureController extends Controller {
    public function index() { return response()->json(Structure::withCount(['divisions'])->get()); }
    public function store(Request $r) {
        $d = $r->validate(['nom'=>'required|string|max:200','type'=>'required|in:Hopital,Centre,Direction Generale','abreviation'=>'required|string|max:20']);
        return response()->json(Structure::create($d), 201);
    }
    public function show(Structure $structure) { return response()->json($structure->load('divisions.services')); }
    public function update(Request $r, Structure $structure) {
        $d = $r->validate(['nom'=>'required|string|max:200','type'=>'required|in:Hopital,Centre,Direction Generale','abreviation'=>'required|string|max:20']);
        $structure->update($d); return response()->json($structure);
    }
    public function destroy(Structure $structure) { $structure->delete(); return response()->json(['message'=>'Supprimé.']); }
    public function divisions(Structure $structure) { return response()->json($structure->divisions()->with('services')->get()); }
}
