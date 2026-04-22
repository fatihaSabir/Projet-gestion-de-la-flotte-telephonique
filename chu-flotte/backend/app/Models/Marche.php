<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Marche extends Model {
    protected $fillable = ['numero','annee','description'];
    public function telephones()   { return $this->hasMany(Telephone::class); }
    public function bonsCommande() { return $this->hasMany(BonCommande::class); }
}
