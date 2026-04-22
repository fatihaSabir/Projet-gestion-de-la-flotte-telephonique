<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class PieceJointe extends Model {
    protected $fillable = ['telephone_id','nom_fichier','chemin','type_fichier','description'];
    public function telephone() { return $this->belongsTo(Telephone::class); }
}
