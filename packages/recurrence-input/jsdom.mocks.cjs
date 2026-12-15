require("@testing-library/jest-dom");

global.React = require("react");

const { getComputedStyle } = window;
window.getComputedStyle = (elt) => getComputedStyle(elt);

Object.defineProperty(window, "matchMedia", {
	writable: true,
	value: jest.fn().mockImplementation((query) => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: jest.fn(),
		removeListener: jest.fn(),
		addEventListener: jest.fn(),
		removeEventListener: jest.fn(),
		dispatchEvent: jest.fn(),
	})),
});

class ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

window.ResizeObserver = ResizeObserver;

class IntersectionObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

window.IntersectionObserver = IntersectionObserver;

window.HTMLElement.prototype.scrollIntoView = jest.fn();
