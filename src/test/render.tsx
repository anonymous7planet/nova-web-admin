/**
 * 컴포넌트 테스트용 render 도우미
 *
 * 실제 앱처럼 QueryClient·라우터로 감싸서 그린다.
 *
 * @example
 * const { user } = renderWithProviders(<LoginForm />);
 * await user.type(screen.getByLabelText(/아이디/), 'planet01');
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { createQueryClient } from '@/app/queryClient';

export function renderWithProviders(
  ui: ReactElement,
  { route = '/', ...options }: RenderOptions & { route?: string } = {},
) {
  const queryClient = createQueryClient();
  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
    options,
  );
  return { ...result, queryClient, user: userEvent.setup() };
}
