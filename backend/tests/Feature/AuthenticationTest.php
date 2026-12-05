<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Sanctum only attaches the session/CSRF middleware to stateful origins.
     */
    private function asSpa(): static
    {
        return $this->withHeader('Origin', 'http://localhost:3000');
    }

    public function test_a_customer_can_register_and_receives_a_session(): void
    {
        $response = $this->asSpa()->postJson('/api/v1/auth/register', [
            'name' => 'Ali Hassan',
            'email' => 'ali@example.com',
            'phone' => '01000000000',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', 'user')
            ->assertJsonStructure(['user' => ['id', 'name', 'email', 'phone', 'role']])
            ->assertJsonMissingPath('token');

        $this->assertDatabaseHas('users', ['email' => 'ali@example.com', 'role' => 'user']);
        $this->assertAuthenticatedAs(User::query()->where('email', 'ali@example.com')->first());
    }

    public function test_registration_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->asSpa()->postJson('/api/v1/auth/register', [
            'name' => 'Ali',
            'email' => 'taken@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_a_user_can_login_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ]);

        $this->asSpa()->postJson('/api/v1/auth/login', [
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonMissingPath('token');

        $this->assertAuthenticatedAs($user);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ]);

        $this->asSpa()->postJson('/api/v1/auth/login', [
            'email' => 'buyer@example.com',
            'password' => 'wrong-password',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_login_requires_a_stateful_origin(): void
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ])->assertStatus(400);
    }

    public function test_me_requires_an_authenticated_session(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', $user->email);
    }

    public function test_logout_ends_the_session(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $this->asSpa()->postJson('/api/v1/auth/logout')->assertOk();

        // Each HTTP request in production starts with a fresh guard; simulate that here.
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }
}
