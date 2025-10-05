import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { I18nLazyProvider } from '../../../providers/I18nLazyProvider';
import LazyLoadingExample from '../LazyLoadingExample';

describe('LazyLoadingExample', () => {
  it('should render without crashing', () => {
    const { container } = render(
      <I18nLazyProvider>
        <LazyLoadingExample />
      </I18nLazyProvider>
    );
    
    expect(container).toBeTruthy();
  });

  it('should be a valid React component', () => {
    expect(LazyLoadingExample).toBeDefined();
    expect(typeof LazyLoadingExample).toBe('function');
  });
});