<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContainerController;

Route::get('/containers/search', [ContainerController::class, 'search']);
Route::get('/containers/{id}/logs', [ContainerController::class, 'logs']);
Route::patch('/containers/{id}/archive', [ContainerController::class, 'archive']);
Route::apiResource('containers', ContainerController::class);