<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Alerte;
use Illuminate\Http\Request;

class AlerteController extends Controller {
    public function index(Request $r) {
        $q = Alerte::orderBy('created_at','desc');
        if ($r->filled('est_lue')) $q->where('est_lue', $r->est_lue === 'true');
        return response()->json($q->paginate($r->get('per_page',20)));
    }
    public function marquerLue(Alerte $alerte) { $alerte->update(['est_lue'=>true]); return response()->json($alerte); }
    public function marquerToutesLues() { Alerte::where('est_lue',false)->update(['est_lue'=>true]); return response()->json(['message'=>'Toutes les alertes marquées comme lues.']); }
    public function destroy(Alerte $alerte) { $alerte->delete(); return response()->json(['message'=>'Alerte supprimée.']); }
}
