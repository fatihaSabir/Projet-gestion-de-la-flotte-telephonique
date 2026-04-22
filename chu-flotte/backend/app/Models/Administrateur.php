<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class Administrateur extends Authenticatable implements JWTSubject {
    protected $table = 'administrateurs';
    protected $fillable = ['nom','prenom','identifiant','mot_de_passe','actif'];
    protected $hidden = ['mot_de_passe'];

    public function getJWTIdentifier() { return $this->getKey(); }
    public function getJWTCustomClaims() { return []; }
}
