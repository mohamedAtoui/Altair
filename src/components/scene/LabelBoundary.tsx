import { Component, type ReactNode } from 'react';

/**
 * Keeps a label failure from taking down the scene.
 *
 * drei's <Text> resolves fonts through troika, which fetches a unicode range
 * index from a CDN. If that request fails — offline, blocked, or a slow
 * network — the promise rejects during render and React tears down the whole
 * tree: the canvas keeps its last frame and every control stops responding.
 * Labels are the only thing that needs the font, so we drop them and keep the
 * particle system interactive.
 */
export class LabelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('Labels disabled — font could not be loaded:', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
