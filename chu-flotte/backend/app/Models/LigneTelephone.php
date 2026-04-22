<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class LigneTelephone extends Model {
    protected $table = 'lignes_telephone';
    protected $fillable = ['numero','forfait','type_tel','nature_forfait','statut'];

    public function affectations() {
        return $this->hasMany(Affectation::class, 'ligne_telephone_id');
    }
    public function affectationActuelle() {
        return $this->hasOne(Affectation::class, 'ligne_telephone_id')
                    ->where('statut','Active')->latest();
    }
}
