<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Structure extends Model {
    protected $fillable = ['nom','type','abreviation'];
    public function divisions() { return $this->hasMany(Division::class); }
}
