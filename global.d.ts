/// <reference types="react" />

declare namespace JSX {
  interface IntrinsicElements {
    'model-viewer': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement>,
      HTMLElement
    > & {
      src?: string;
      alt?: string;
      'camera-controls'?: boolean | '';
      'auto-rotate'?: boolean | '';
      'shadow-intensity'?: string;
      'environment-image'?: string;
      exposure?: string;
      'shadow-softness'?: string;
      'tone-mapping'?: string;
      'camera-orbit'?: string;
      'min-camera-orbit'?: string;
      'max-camera-orbit'?: string;
      'field-of-view'?: string;
      'interaction-prompt'?: string;
      ar?: boolean | '';
      'ar-modes'?: string;
      autoRotate?: boolean;
      cameraOrbit?: string;
      fieldOfView?: string;
      ref?: React.Ref<HTMLElement>;
      suppressHydrationWarning?: boolean;
    };
  }
}

export {};
