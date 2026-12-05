<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminUserTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_and_customers_cannot_reach_the_user_admin_api(): void
    {
        $customer = User::factory()->create();

        $this->getJson('/api/v1/admin/users')->assertUnauthorized();

        Sanctum::actingAs($customer, ['customer']);

        $this->getJson('/api/v1/admin/users')->assertForbidden();
        $this->putJson("/api/v1/admin/users/{$customer->id}/role", ['role' => 'admin'])
            ->assertForbidden();
    }

    public function test_admin_can_list_users_with_their_order_counts(): void
    {
        $this->asAdmin();

        User::factory()->create([
            'name' => 'Mona Ali',
            'email' => 'mona@example.com',
            'phone' => '01011112222',
        ]);

        $this->getJson('/api/v1/admin/users')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [['id', 'name', 'email', 'phone', 'role', 'orders_count', 'created_at']],
                'meta',
            ])
            ->assertJsonCount(2, 'data');
    }

    public function test_users_can_be_filtered_by_role_and_searched(): void
    {
        $this->asAdmin();

        User::factory()->create(['name' => 'Mona Ali', 'email' => 'mona@example.com']);

        $this->getJson('/api/v1/admin/users?role=admin')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/users?role=user')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/users?search=mona')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/users?search=nobody')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_admin_can_promote_and_demote_another_user(): void
    {
        $this->asAdmin();

        $customer = User::factory()->create();

        $this->putJson("/api/v1/admin/users/{$customer->id}/role", ['role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');

        $this->assertSame(UserRole::Admin, $customer->refresh()->role);

        $this->putJson("/api/v1/admin/users/{$customer->id}/role", ['role' => 'user'])
            ->assertOk()
            ->assertJsonPath('data.role', 'user');
    }

    public function test_invalid_roles_are_rejected(): void
    {
        $this->asAdmin();

        $customer = User::factory()->create();

        $this->putJson("/api/v1/admin/users/{$customer->id}/role", ['role' => 'owner'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('role');
    }

    public function test_admin_cannot_demote_themselves(): void
    {
        $admin = $this->asAdmin();

        $this->putJson("/api/v1/admin/users/{$admin->id}/role", ['role' => 'user'])
            ->assertStatus(409)
            ->assertJsonPath('message', 'You cannot remove your own admin role.');

        $this->assertSame(UserRole::Admin, $admin->refresh()->role);
    }

    public function test_admin_can_delete_a_customer(): void
    {
        $this->asAdmin();

        $customer = User::factory()->create();

        $this->deleteJson("/api/v1/admin/users/{$customer->id}")->assertNoContent();

        $this->assertDatabaseMissing('users', ['id' => $customer->id]);
    }

    public function test_admin_cannot_delete_their_own_account(): void
    {
        $admin = $this->asAdmin();

        $this->deleteJson("/api/v1/admin/users/{$admin->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'You cannot delete your own account.');

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_customers_with_orders_cannot_be_deleted(): void
    {
        $this->asAdmin();

        $customer = User::factory()->create();
        $customer->orders()->create([
            'order_number' => 'ORD-TEST-0001',
            'status' => 'pending',
            'total_amount' => 1000,
            'full_name' => 'Mona Ali',
            'phone' => '01011112222',
            'city' => 'Cairo',
            'address' => '5 El Nasr Street',
        ]);

        $this->deleteJson("/api/v1/admin/users/{$customer->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'This customer has placed orders, so the account cannot be deleted.');

        $this->assertDatabaseHas('users', ['id' => $customer->id]);
    }

    private function asAdmin(): User
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);

        Sanctum::actingAs($admin, ['admin']);

        return $admin;
    }
}
