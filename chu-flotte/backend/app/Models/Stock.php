<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Stock extends Model {
    protected $table    = 'stock';
    protected $fillable = ['telephone_id','quantite','type','motif'];
    public function telephone() { return $this->belongsTo(Telephone::class); }
}
