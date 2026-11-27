"use client";

import { Component, type ReactNode } from "react";
import { useStore } from "@/store/useStore";

/** If the 3D scene throws (context creation, shader compile…), fall back to static. */
export class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[angeethi] WebGL scene failed, using static fallback.", error);
    useStore.getState().set({ webgl: false, sceneReady: true });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
