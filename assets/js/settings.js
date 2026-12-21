/**
 * BLT Events - Settings screen behaviour.
 *
 * - Payments tab: highlights the default provider card, and shows the
 *   settings panel for every provider that is switched on. Several can be
 *   enabled at once, so panel visibility follows the enable checkboxes
 *   rather than the default-provider radio.
 * - Shortcodes tab: copy-to-clipboard buttons.
 */
(function ($) {
	'use strict';

	$(function () {
		// --- Unsaved changes warning ---
		// Each tab is its own <form>, so this only ever tracks the one
		// visible on the current page load.
		var $settingsForm = $('.blt-events-settings form');

		if ($settingsForm.length) {
			// Compared against the live form on every change, rather than a
			// one-way flag flipped true on the first change: switching a
			// field back to its original value (e.g. undoing an edit before
			// navigating away) should also clear the warning, not just
			// setting a new one.
			var initialState = $settingsForm.serialize();
			var isDirty = false;

			$settingsForm.on('change input', 'input, select, textarea', function () {
				isDirty = $settingsForm.serialize() !== initialState;
			});

			// A real save also unloads the page, so the flag has to clear
			// before that happens or Save would trigger its own warning.
			$settingsForm.on('submit', function () {
				isDirty = false;
			});

			$(window).on('beforeunload', function (e) {
				if (!isDirty) {
					return undefined;
				}

				e.preventDefault();
				e.returnValue = '';
				return '';
			});
		}

		// --- Media-library image pickers (e.g. the fallback event image) ---
		$('[data-blt-image-picker]').each(function () {
			var $picker = $(this);
			var $id = $picker.find('[data-blt-image-id]');
			var $preview = $picker.find('[data-blt-image-preview]');
			var $select = $picker.find('[data-blt-image-select]');
			var $remove = $picker.find('[data-blt-image-remove]');
			var frame = null;

			function setImage(id, url) {
				$id.val(id || '').trigger('change');
				$preview.toggleClass('has-image', !!url).empty();

				if (url) {
					$preview.append($('<img>').attr({ src: url, alt: '' }));
				}

				$remove.prop('hidden', !url);
				$select.text($select.data(url ? 'labelChange' : 'labelChoose'));
			}

			$select.on('click', function () {
				if (typeof wp === 'undefined' || !wp.media) {
					return;
				}

				if (!frame) {
					frame = wp.media({
						title: $select.data('title'),
						button: { text: $select.data('button') },
						multiple: false,
						library: { type: 'image' }
					});

					frame.on('select', function () {
						var att = frame.state().get('selection').first().toJSON();
						var url = att.sizes && att.sizes.medium ? att.sizes.medium.url : att.url;
						setImage(att.id, url);
					});
				}

				frame.open();
			});

			$remove.on('click', function () {
				setImage('', '');
			});
		});

		// --- Payment provider selection ---
		var $providerRadios = $('input[name="blt_events_payment_provider"]');
		var $cards = $providerRadios.closest('.blt-select-card');
		var $enableBoxes = $('input[name="blt_events_enabled_providers[]"]');

		function enabledProviders() {
			var enabled = [];

			$enableBoxes.filter(':checked').each(function () {
				enabled.push($(this).val());
			});

			// The default is always usable, whether or not it was ticked —
			// this mirrors the same rule on the PHP side.
			var current = $providerRadios.filter(':checked').val();
			if (current && current !== 'none' && enabled.indexOf(current) === -1) {
				enabled.push(current);
			}

			return enabled;
		}

		function syncProviderPanels() {
			var provider = $providerRadios.filter(':checked').val();
			var enabled = enabledProviders();

			$cards.each(function () {
				var $card = $(this);
				$card.toggleClass('is-selected', $card.find('input[type="radio"]').val() === provider);
			});

			$('.blt-provider-panel').each(function () {
				var $panel = $(this);
				$panel.toggle(enabled.indexOf(String($panel.data('provider'))) !== -1);
			});

			// A provider cannot be the default while it is switched off, so
			// ticking it off also releases the radio next to it.
			$enableBoxes.each(function () {
				var $box = $(this);
				var slug = $box.val();

				if (!$box.prop('checked') && slug === provider) {
					$providerRadios.filter('[value="none"]').prop('checked', true);
				}
			});
		}

		if ($cards.length) {
			$providerRadios.on('change', syncProviderPanels);
			$enableBoxes.on('change', syncProviderPanels);
			syncProviderPanels();
		}

		// --- Payments: label past Stripe payments with their event and tickets ---
		// Works through the payments a batch at a time (resuming from the last
		// registration ID the server reports) so no single request can time out.
		var $backfill = $('[data-blt-stripe-backfill]');

		if ($backfill.length) {
			var backfillCfg = $backfill.data('config') || {};
			var $start = $backfill.find('[data-blt-backfill-start]');
			var $overwrite = $backfill.find('[data-blt-backfill-overwrite]');
			var $progress = $backfill.find('[data-blt-backfill-progress]');
			var $fill = $backfill.find('[data-blt-backfill-fill]');
			var $status = $backfill.find('[data-blt-backfill-status]');
			var $errors = $backfill.find('[data-blt-backfill-errors]');

			var fmt = function (template, values) {
				return String(template).replace(/%(\d)\$s/g, function (match, n) {
					return values[n - 1];
				});
			};

			var finishBackfill = function (message) {
				$status.text(message);
				$start.prop('disabled', false);
			};

			var runBackfill = function (afterId, totals, overwrite) {
				$.post(backfillCfg.ajaxUrl, {
					action: backfillCfg.action,
					nonce: backfillCfg.nonce,
					after_id: afterId,
					overwrite: overwrite ? 1 : 0
				}).done(function (res) {
					if (!res || !res.success) {
						finishBackfill(res && res.data && res.data.message ? res.data.message : backfillCfg.i18n.requestFailed);
						return;
					}

					var d = res.data;
					totals.processed += d.processed;
					totals.updated += d.updated;
					totals.skipped += d.skipped;
					totals.failed += d.failed;

					$.each(d.errors || [], function (i, message) {
						if ($errors.children().length < 20) {
							$('<li>').text(message).appendTo($errors);
						}
					});

					var total = Math.max(backfillCfg.total || 0, totals.processed);
					$fill.css('width', (total ? Math.min(100, (totals.processed / total) * 100) : 100) + '%');

					if (d.done) {
						$fill.css('width', '100%');
						finishBackfill(fmt(backfillCfg.i18n.summary, [totals.updated, totals.skipped, totals.failed]));
						return;
					}

					$status.text(fmt(backfillCfg.i18n.progress, [totals.processed, total]));
					runBackfill(d.last_id, totals, overwrite);
				}).fail(function () {
					finishBackfill(backfillCfg.i18n.requestFailed);
				});
			};

			$start.on('click', function () {
				$start.prop('disabled', true);
				$errors.empty();
				$fill.css('width', '0');
				$progress.prop('hidden', false);
				$status.text(backfillCfg.i18n.running);

				runBackfill(0, { processed: 0, updated: 0, skipped: 0, failed: 0 }, $overwrite.is(':checked'));
			});
		}

		// --- Currency display: exactly one of symbol / code, never both or neither ---
		var $currencySymbol = $('input[name="blt_events_display_currency_sign"]');
		var $currencyCode = $('input[name="blt_events_display_currency"]');

		if ($currencySymbol.length && $currencyCode.length) {
			$currencySymbol.on('change', function () {
				$currencyCode.prop('checked', !this.checked);
			});

			$currencyCode.on('change', function () {
				$currencySymbol.prop('checked', !this.checked);
			});
		}

		// --- Appearance: live token preview ---
		var $preview = $('[data-blt-preview]');

		if ($preview.length) {
			var $modeRadios = $('[data-blt-style-mode]');
			var $primary = $('[data-blt-preview-primary]');
			var $radius = $('[data-blt-preview-radius]');

			// Mirrors BLT_Events_Appearance::readable_on() so the preview and
			// the saved page agree on when to flip to dark text.
			function readableOn(hex) {
				var rgb = toRgb(hex);
				if (!rgb) {
					return '#ffffff';
				}

				var channels = rgb.map(function (c) {
					c = c / 255;
					return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
				});

				var luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
				return luminance > 0.45 ? '#111827' : '#ffffff';
			}

			function toRgb(hex) {
				if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex || '')) {
					return null;
				}

				var h = hex.slice(1);
				if (h.length === 3) {
					h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
				}

				return [
					parseInt(h.slice(0, 2), 16),
					parseInt(h.slice(2, 4), 16),
					parseInt(h.slice(4, 6), 16)
				];
			}

			function shade(hex, amount) {
				var rgb = toRgb(hex);
				if (!rgb) {
					return hex;
				}

				return '#' + rgb.map(function (c) {
					var v = amount < 0 ? c * (1 + amount) : c + (255 - c) * amount;
					return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2);
				}).join('');
			}

			function syncPreview() {
				var mode = $modeRadios.filter(':checked').val();

				$modeRadios.closest('.blt-select-card').each(function () {
					var $card = $(this);
					$card.toggleClass('is-selected', $card.find('input[type="radio"]').val() === mode);
				});

				$('[data-blt-style-panel]').toggle(mode !== 'off');

				var primary = ($primary.val() || '').trim();
				var radius = ($radius.val() || '').trim();
				var el = $preview[0];

				if (toRgb(primary)) {
					el.style.setProperty('--blt-e-primary', primary);
					el.style.setProperty('--blt-e-primary-hover', shade(primary, -0.15));
					el.style.setProperty('--blt-e-primary-tint', shade(primary, 0.92));
					el.style.setProperty('--blt-e-on-primary', readableOn(primary));
				} else {
					['--blt-e-primary', '--blt-e-primary-hover', '--blt-e-primary-tint', '--blt-e-on-primary']
						.forEach(function (token) { el.style.removeProperty(token); });
				}

				if (radius !== '' && !isNaN(parseInt(radius, 10))) {
					el.style.setProperty('--blt-e-radius', parseInt(radius, 10) + 'px');
				} else {
					el.style.removeProperty('--blt-e-radius');
				}
			}

			$modeRadios.on('change', syncPreview);
			$primary.on('input change', syncPreview);
			$radius.on('input change', syncPreview);
			syncPreview();
		}

		// --- Shortcode builder ---
		var $builder = $('[data-blt-builder]');

		if ($builder.length) {
			var $output = $builder.find('[data-blt-builder-output]');
			var $copy = $builder.find('[data-blt-builder-copy]');

			function buildShortcode() {
				var parts = [];

				$builder.find('[data-blt-att]').each(function () {
					var $field = $(this);
					var name = $field.data('bltAtt');
					var fallback = String($field.data('bltDefault'));
					var value;

					if ($field.is(':checkbox')) {
						value = $field.prop('checked') ? String($field.data('bltOn')) : fallback;
					} else {
						value = String($field.val() || '');
					}

					// Emit only what differs from the shortcode's own default,
					// so the copied string stays as short as possible.
					if (value === '' || value === fallback) {
						return;
					}

					parts.push(name + '="' + value.replace(/"/g, '') + '"');
				});

				var shortcode = '[blt_events_calendar' + (parts.length ? ' ' + parts.join(' ') : '') + ']';

				$output.text(shortcode);
				$copy.attr('data-shortcode', shortcode).data('shortcode', shortcode);
			}

			$builder.on('change input', '[data-blt-att]', buildShortcode);
			buildShortcode();
		}

		// --- Copy shortcode buttons ---
		$(document).on('click', '.blt-copy-shortcode', function () {
			var $button = $(this);
			var text = $button.data('shortcode') || '';

			function markCopied() {
				var original = $button.text();
				$button.addClass('is-copied').text($button.data('copiedLabel') || 'Copied!');
				window.setTimeout(function () {
					$button.removeClass('is-copied').text(original);
				}, 1600);
			}

			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(text).then(markCopied);
				return;
			}

			// Fallback for non-secure contexts.
			var $temp = $('<textarea readonly>').val(text).css({ position: 'absolute', left: '-9999px' }).appendTo('body');
			$temp[0].select();
			try {
				document.execCommand('copy');
				markCopied();
			} catch (e) {
				// Leave the button as-is; user can select the code manually.
			}
			$temp.remove();
		});
	});
})(jQuery);
