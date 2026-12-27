/** 화면 구성 부품: Card, EmptyState, Badge, Skeleton */
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { Skeleton, SkeletonArea, SkeletonText } from './Skeleton';

describe('Card', () => {
  it('제목을 주면 h2 로 그리고, 그 제목이 영역 이름이 된다', () => {
    render(
      <Card
        as="section"
        title="기본 정보"
        description="가입할 때 입력한 정보"
        actions={<a href="/me/edit">수정</a>}
      >
        내용
      </Card>,
    );
    const region = screen.getByRole('region', { name: '기본 정보' });
    expect(screen.getByRole('heading', { level: 2, name: '기본 정보' })).toBeInTheDocument();
    expect(region).toHaveTextContent('가입할 때 입력한 정보');
    expect(region).toHaveTextContent('내용');
    expect(screen.getByRole('link', { name: '수정' })).toBeInTheDocument();
  });

  it('제목이 없으면 머리 영역 없이 내용만, 여백은 padding 으로 바꾼다', () => {
    const { container } = render(<Card padding="lg">내용</Card>);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveClass('p-6', 'rounded-xl');
  });
});

describe('EmptyState', () => {
  it('문구가 없으면 기본 문구를, action 을 주면 버튼을 보여 준다', () => {
    const { rerender } = render(<EmptyState />);
    expect(screen.getByText('표시할 내용이 없습니다.')).toBeInTheDocument();

    rerender(
      <EmptyState
        message="아직 쓴 글이 없습니다."
        action={<button type="button">글쓰기</button>}
      />,
    );
    expect(screen.getByText('아직 쓴 글이 없습니다.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '글쓰기' })).toBeInTheDocument();
  });
});

describe('Badge', () => {
  it('variant 에 따라 색 클래스를 붙인다', () => {
    render(
      <>
        <Badge>대표</Badge>
        <Badge variant="danger">정지</Badge>
        <Badge variant="info">확정 대기</Badge>
      </>,
    );
    expect(screen.getByText('대표')).toHaveClass('text-primary');
    expect(screen.getByText('정지')).toHaveClass('text-danger');
    expect(screen.getByText('확정 대기')).toHaveClass('text-info');
  });
});

describe('Skeleton', () => {
  it('화면 읽기 프로그램에는 숨기고, SkeletonText 는 줄 수만큼 그린다', () => {
    const { container } = render(
      <>
        <Skeleton className="h-5 w-32" />
        <SkeletonText lines={3} />
      </>,
    );
    const [single, text] = Array.from(container.children);
    expect(single).toHaveAttribute('aria-hidden', 'true');
    expect(text).toHaveAttribute('aria-hidden', 'true');
    expect(text?.children).toHaveLength(3);
    // 마지막 줄은 짧게
    expect(text?.lastElementChild).toHaveClass('w-2/3');
  });
});

describe('SkeletonArea', () => {
  it('회색 자리 묶음을 "불러오는 중" 상태로 알린다', () => {
    const { rerender } = render(
      <SkeletonArea>
        <Skeleton className="h-4" />
      </SkeletonArea>,
    );
    expect(screen.getByRole('status', { name: '불러오는 중…' })).toBeInTheDocument();

    rerender(
      <SkeletonArea label="회원 목록 불러오는 중">
        <Skeleton className="h-4" />
      </SkeletonArea>,
    );
    expect(screen.getByRole('status', { name: '회원 목록 불러오는 중' })).toBeInTheDocument();
  });
});
