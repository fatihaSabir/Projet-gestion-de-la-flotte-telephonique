<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Stock;
use App\Models\Telephone;
use Illuminate\Http\Request;

class StockController extends Controller {
    public function index(Request $r) {
        $q = Telephone::with(['marche','bonCommande'])->where('statut','Disponible');
        if ($r->filled('marque')) $q->where('marque','like',"%{$r->marque}%");
        return response()->json($q->get());
    }
    public function mouvements(Request $r) {
        $q = Stock::with('telephone')->orderBy('created_at','desc');
        return response()->json($q->paginate($r->get('per_page',20)));
    }
    public function entree(Request $r) {
        $d = $r->validate(['telephone_id'=>'required|exists:telephones,id','quantite'=>'required|integer|min:1','motif'=>'nullable|string']);
        $stock = Stock::create(['telephone_id'=>$d['telephone_id'],'quantite'=>$d['quantite'],'type'=>'Entree','motif'=>$d['motif'] ?? 'Entrée manuelle']);
        Telephone::find($d['telephone_id'])->update(['statut'=>'Disponible']);
        return response()->json($stock, 201);
    }
    public function sortie(Request $r) {
        $d = $r->validate(['telephone_id'=>'required|exists:telephones,id','quantite'=>'required|integer|min:1','motif'=>'nullable|string']);
        $stock = Stock::create(['telephone_id'=>$d['telephone_id'],'quantite'=>$d['quantite'],'type'=>'Sortie','motif'=>$d['motif'] ?? 'Sortie manuelle']);
        return response()->json($stock, 201);
    }
}
