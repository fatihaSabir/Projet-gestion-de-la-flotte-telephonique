<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\PieceJointe;
use App\Models\Telephone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PieceJointeController extends Controller {
    public function store(Request $r, Telephone $telephone) {
        $r->validate(['fichier'=>'required|file|max:10240','description'=>'nullable|string|max:200']);
        $path = $r->file('fichier')->store('pieces_jointes','public');
        $pj = PieceJointe::create([
            'telephone_id' => $telephone->id,
            'nom_fichier'  => $r->file('fichier')->getClientOriginalName(),
            'chemin'       => $path,
            'type_fichier' => $r->file('fichier')->getMimeType(),
            'description'  => $r->description,
        ]);
        return response()->json($pj, 201);
    }
    public function destroy(PieceJointe $pieceJointe) {
        Storage::disk('public')->delete($pieceJointe->chemin);
        $pieceJointe->delete();
        return response()->json(['message'=>'Fichier supprimé.']);
    }
    public function download(PieceJointe $pieceJointe) {
        return Storage::disk('public')->download($pieceJointe->chemin, $pieceJointe->nom_fichier);
    }
}
