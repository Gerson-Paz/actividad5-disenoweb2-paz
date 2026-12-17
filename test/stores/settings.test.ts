import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useSettingsStore } from '~/stores/settings';

// Mock the useColorMode composable
vi.mock('#imports', () => ({
	useColorMode: () => ({
		value: 'dark',
		preference: 'dark',
	}),
	useAppConfig: () => ({
		ui: {
			colors: {},
		},
	}),
}));

describe('settings store', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		// Clear localStorage before each test
		localStorage.clear();
	});

	describe('initial state', () => {
		it('should have default values', () => {
			const store = useSettingsStore();
			expect(store.sidebarOpen).toBe(true);
			expect(store.isDarkMode).toBe(true);
			expect(store.currentTheme).toBe('purple');
			expect(store.currentNeutral).toBe('neutral');
			expect(store.currentRadius).toBe('md');
			expect(store.ollamaHost).toBe('127.0.0.1');
			expect(store.ollamaPort).toBe(11434);
		});
	});

	describe('LAN connection', () => {
		it('uses the website host for a new visitor on the network', () => {
			const previousUrl = window.location.href;
			try {
				window.happyDOM.setURL('http://172.25.4.238:8080/');
				const store = useSettingsStore();
				expect(store.ollamaHost).toBe('172.25.4.238');
				store.setOllamaHost('127.0.0.1');
				expect(store.ollamaHost).toBe('172.25.4.238');
				store.setOllamaHost('192.168.1.20');
				expect(store.ollamaHost).toBe('192.168.1.20');
			} finally {
				localStorage.clear();
				window.happyDOM.setURL(previousUrl);
			}
		});
	});

	describe('actions', () => {
		it('should toggle sidebar', () => {
			const store = useSettingsStore();
			expect(store.sidebarOpen).toBe(true);
			store.toggleSidebar();
			expect(store.sidebarOpen).toBe(false);
			store.toggleSidebar();
			expect(store.sidebarOpen).toBe(true);
		});

		it('should set color mode', () => {
			const store = useSettingsStore();
			store.setColorMode('light');
			expect(store.isDarkMode).toBe(false);
			store.setColorMode('dark');
			expect(store.isDarkMode).toBe(true);
		});

		it('should set theme', () => {
			const store = useSettingsStore();
			store.setTheme('blue');
			expect(store.currentTheme).toBe('blue');
			store.setTheme('red');
			expect(store.currentTheme).toBe('red');
		});

		it('should set neutral', () => {
			const store = useSettingsStore();
			store.setNeutral('slate');
			expect(store.currentNeutral).toBe('slate');
			store.setNeutral('zinc');
			expect(store.currentNeutral).toBe('zinc');
		});

		it('should set radius', () => {
			const store = useSettingsStore();
			store.setRadius('none');
			expect(store.currentRadius).toBe('none');
			store.setRadius('lg');
			expect(store.currentRadius).toBe('lg');
		});

		it('should set Ollama host', () => {
			const store = useSettingsStore();
			store.setOllamaHost('localhost');
			expect(store.ollamaHost).toBe('localhost');
			store.setOllamaHost('192.168.1.100');
			expect(store.ollamaHost).toBe('192.168.1.100');
		});

		it('should set Ollama port', () => {
			const store = useSettingsStore();
			store.setOllamaPort(8080);
			expect(store.ollamaPort).toBe(8080);
			store.setOllamaPort(3000);
			expect(store.ollamaPort).toBe(3000);
		});
	});

	describe('persistence', () => {
		it('should persist settings in localStorage', () => {
			const store = useSettingsStore();

			// Modify settings
			store.setColorMode('light');
			store.setTheme('blue');
			store.setNeutral('slate');

			// Create new store instance to test persistence
			const newStore = useSettingsStore();
			expect(newStore.isDarkMode).toBe(false);
			expect(newStore.currentTheme).toBe('blue');
			expect(newStore.currentNeutral).toBe('slate');
		});
	});

	describe('color mode', () => {
		it('should initialize with dark mode', () => {
			const store = useSettingsStore();
			expect(store.isDarkMode).toBe(true);
		});

		it('should handle color mode changes', () => {
			const store = useSettingsStore();
			store.setColorMode('light');
			expect(store.isDarkMode).toBe(false);
		});
	});
});

it('restaura la personalización guardada y restablece los valores iniciales', async () => {
  const { nextTick } = await import('vue');
  localStorage.clear();
  setActivePinia(createPinia());
  const store = useSettingsStore();
  store.setFollowSystem(false);
  store.setColorMode('light');
  store.setRadius('none');
  store.setMaxWidth('6xl');
  store.setNeutral('stone');
  store.setCustomPrimaryColor('#335577');
  await nextTick();
  store.$dispose();
  setActivePinia(createPinia());
  const recovered = useSettingsStore();
  expect(recovered.followSystem).toBe(false);
  expect(recovered.isDarkMode).toBe(false);
  expect(recovered.currentRadius).toBe('none');
  expect(recovered.currentMaxWidth).toBe('6xl');
  expect(recovered.currentNeutral).toBe('stone');
  expect(recovered.customPrimaryColor).toBe('#335577');
  expect(document.documentElement.style.getPropertyValue('--ui-color-primary-500')).toBe('#335577');
  recovered.resetSettings();
  expect(recovered.currentTheme).toBe('purple');
  expect(recovered.followSystem).toBe(true);
  expect(recovered.currentMaxWidth).toBe('4xl');
  expect(recovered.currentRadius).toBe('md');
  expect(document.documentElement.style.getPropertyValue('--ui-color-primary-500')).toBe('');
});
