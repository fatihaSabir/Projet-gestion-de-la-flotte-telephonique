<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Telephone extends Model {
    protected $fillable = ['numero','imei','numero_serie','marque','modele','type','statut','marche_id','bon_commande_id','numero_prestation'];

    public function marche()       { return $this->belongsTo(Marche::class); }
    public function bonCommande()  { return $this->belongsTo(BonCommande::class); }
    public function piecesJointes(){ return $this->hasMany(PieceJointe::class); }
    public function affectations() { return $this->hasMany(Affectation::class); }
    public function affectationActuelle() {
        return $this->hasOne(Affectation::class)->where('statut','Active')->latest();
    }
    public function stocks()       { return $this->hasMany(Stock::class); }
}
