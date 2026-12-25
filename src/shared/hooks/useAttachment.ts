/**
 * 첨부 파일 받기 (신고 증거 파일·대화의 사진, 문의 첨부 파일)
 *
 * 토큰을 보내야 해서 `<img src>` 로 바로 부를 수 없다.
 * 받을 때마다 활동 기록이 남으므로 화면에 있는 동안 한 번만 받고, 떠나면 바로 지운다.
 */
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http';
import { downloadBlob } from '@/shared/utils/file';

/** 첨부 파일 (nova-api `ReportDto.FileResponse`, `InquiryDto.FileResponse`) */
export interface Attachment {
  fileId: number;
  fileName: string;
  /** 화면에 이미지로 보여 줄 수 있는지. false 면 내려받기만 한다 */
  image: boolean;
  /** 바이트 */
  size: number;
  /** 로그인 토큰을 보내야 받을 수 있다 */
  url: string;
}

const fileOptions = (url: string) =>
  queryOptions({
    queryKey: ['attachment', url],
    queryFn: async () => (await http.download(url)).blob,
    staleTime: Infinity,
    gcTime: 0,
    // 오류는 이미지 자리에 보여 준다
    meta: { skipGlobalErrorHandler: true },
  });

/**
 * 미리보기로 쓸 이미지
 *
 * @example const { data: blob, isError } = useAttachmentImage(file.url);
 */
export function useAttachmentImage(url: string) {
  return useQuery(fileOptions(url));
}

/**
 * 내려받기. 화면에 보이는 이미지는 다시 받지 않는다. 실패하면 공통 오류 처리기가 알린다
 *
 * @example const download = useDownloadAttachment(); download.mutate(file);
 */
export function useDownloadAttachment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ url, fileName }: Attachment) =>
      downloadBlob(await queryClient.fetchQuery(fileOptions(url)), fileName),
  });
}
