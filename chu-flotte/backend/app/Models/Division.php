<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Division extends Model {
    protected $fillable = ['nom','structure_id'];
    public function structure() { return $this->belongsTo(Structure::class); }
    public function services()  { return $this->hasMany(Service::class); }
}
