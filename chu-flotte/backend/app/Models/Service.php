<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Service extends Model {
    protected $fillable = ['nom','division_id'];
    public function division()     { return $this->belongsTo(Division::class); }
    public function affectations() { return $this->hasMany(Affectation::class); }
}
