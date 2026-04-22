<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Alerte extends Model {
    protected $fillable = ['type','message','niveau','est_lue'];
    protected $casts    = ['est_lue'=>'boolean'];
}
