<?php
declare( strict_types=1 );

use Brain\Monkey\Functions;

/**
 * @covers BLT_Events_Helpers::event_card_image
 * @covers BLT_Events_Helpers::fallback_image_id
 */
class EventCardImageTest extends BLT_Events_TestCase {

	public function test_featured_image_wins_over_fallback(): void {
		Functions\when( 'has_post_thumbnail' )->justReturn( true );
		Functions\when( 'get_the_post_thumbnail' )->justReturn( '<img src="featured.jpg">' );
		Functions\when( 'get_option' )->justReturn( 55 );

		$this->assertSame( '<img src="featured.jpg">', BLT_Events_Helpers::event_card_image( 10, 'medium' ) );
	}

	public function test_fallback_used_when_no_featured_image(): void {
		Functions\when( 'has_post_thumbnail' )->justReturn( false );
		Functions\when( 'get_option' )->justReturn( '55' );
		Functions\when( 'wp_attachment_is_image' )->justReturn( true );
		Functions\expect( 'wp_get_attachment_image' )
			->once()
			->with( 55, 'medium', false, \Mockery::type( 'array' ) )
			->andReturn( '<img src="fallback.jpg">' );

		$this->assertSame( '<img src="fallback.jpg">', BLT_Events_Helpers::event_card_image( 10, 'medium' ) );
	}

	public function test_empty_when_no_featured_image_and_no_fallback(): void {
		Functions\when( 'has_post_thumbnail' )->justReturn( false );
		Functions\when( 'get_option' )->justReturn( 0 );

		$this->assertSame( '', BLT_Events_Helpers::event_card_image( 10, 'medium' ) );
	}

	public function test_deleted_fallback_attachment_is_ignored(): void {
		Functions\when( 'has_post_thumbnail' )->justReturn( false );
		Functions\when( 'get_option' )->justReturn( 55 );
		Functions\when( 'wp_attachment_is_image' )->justReturn( false );

		$this->assertSame( 0, BLT_Events_Helpers::fallback_image_id() );
		$this->assertSame( '', BLT_Events_Helpers::event_card_image( 10, 'medium' ) );
	}
}
