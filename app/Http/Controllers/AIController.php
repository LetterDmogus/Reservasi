<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\Item;
use Inertia\Inertia;
class AIController extends Controller
{
    public function index()
    {
        Inertia::render('chattest');
    }
}
