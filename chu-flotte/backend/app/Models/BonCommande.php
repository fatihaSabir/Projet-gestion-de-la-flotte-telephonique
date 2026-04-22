<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class BonCommande extends Model {
    protected $table = 'bons_commande';
    protected $fillable = ['numero','annee','marche_id','numero_prestation'];
    public function marche()     { return $this->belongsTo(Marche::class); }
    public function telephones() { return $this->hasMany(Telephone::class, 'bon_commande_id'); }
}
