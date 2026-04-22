<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller {
    public function index(Request $r) {
        $q = Service::with(['division.structure']);
        if ($r->filled('division_id')) $q->where('division_id', $r->division_id);
        if ($r->filled('structure_id')) $q->whereHas('division', fn($dq) => $dq->where('structure_id', $r->structure_id));
        return response()->json($q->get());
    }
    public function store(Request $r) {
        $d = $r->validate(['nom'=>'required|string|max:200','division_id'=>'required|exists:divisions,id']);
        return response()->json(Service::create($d), 201);
    }
    public function show(Service $service) { return response()->json($service->load('division.structure')); }
    public function update(Request $r, Service $service) {
        $d = $r->validate(['nom'=>'required|string|max:200','division_id'=>'required|exists:divisions,id']);
        $service->update($d); return response()->json($service);
    }
    public function destroy(Service $service) { $service->delete(); return response()->json(['message'=>'Supprimé.']); }
}
