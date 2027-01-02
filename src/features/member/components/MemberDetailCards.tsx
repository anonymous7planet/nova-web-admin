/**
 * 회원 상세의 정보 카드들 (개인정보 삭제 안내·가입 반려·정지·계정·프로필·학력과 직업·생활·자기소개·사진)
 *
 * 이름·이메일·휴대폰은 서버가 가린 값을 그대로 보여 준다.
 *
 * @example <MemberDetailCards member={data} />
 */
import { useTranslation } from 'react-i18next';
import { YesNoCode, type YesNo } from '@/shared/api/codes';
import { useEnumCodes } from '@/shared/hooks/useEnumCodes';
import { useFormatter } from '@/shared/hooks/useFormatter';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { MemberName } from '@/shared/ui/MemberName';
import { getAge } from '@/shared/utils/date';
import type { MemberDetail } from '../model/types';
import { InfoItem, InfoList } from './InfoList';
import { MemberPhoto } from './MemberPhoto';

/** 서버 코드의 표시 이름. 이름을 받지 못하면 코드 값을 그대로 보여 준다 */
function CodeText({ name, value }: { name: string; value: string }) {
  return useEnumCodes(name, { silent: true }).labelOf(value);
}

export function MemberDetailCards({
  member,
  compareIdPhoto = false,
  revealName = false,
  summaryShown = false,
}: {
  member: MemberDetail;
  /** 소개팅 심사처럼 증명사진을 따로 두고 비교할 때 */
  compareIdPhoto?: boolean;
  /** 이름 항목에 "이름 보기"를 둘 때 (회원 상세) */
  revealName?: boolean;
  /** 위에 요약 칸이 있어 마지막 접속·신고 건수를 뺄 때 (회원 상세) */
  summaryShown?: boolean;
}) {
  const { t } = useTranslation('member');
  const { t: tc } = useTranslation();
  const f = useFormatter();
  const { summary, info, images } = member;
  const { account } = info;
  const idPhotos = images.filter((image) => image.isIdPhoto === YesNoCode.YES.code);
  const otherPhotos = images.filter((image) => image.isIdPhoto !== YesNoCode.YES.code);

  const photoList = (photos: typeof images, className: string) => (
    <ul className={className}>
      {photos.map(({ imageId, url, isMain, isIdPhoto, sortOrder }) => (
        <li key={imageId} className="relative aspect-square overflow-hidden rounded-md bg-muted">
          <MemberPhoto url={url} alt={t('detail.photo', { number: sortOrder })} />
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            {isMain === YesNoCode.YES.code && (
              <Badge variant="solid">{t('detail.mainPhoto')}</Badge>
            )}
            {isIdPhoto === YesNoCode.YES.code && (
              <Badge variant="solid">{t('detail.idPhoto')}</Badge>
            )}
          </div>
        </li>
      ))}
    </ul>
  );

  const yesNo = (value: YesNo | null) => value && tc(`code.yesNo.${value}`);
  /** "예 (하루 10개비, 전자담배)" */
  const habit = (value: YesNo | null, details: (string | null)[]) => {
    const extra = details.filter(Boolean).join(', ');
    return value === YesNoCode.YES.code && extra ? `${yesNo(value)} (${extra})` : yesNo(value);
  };

  /** 서버 코드 값을 이름으로 보여 주는 칸 */
  const codeItem = (name: string, value: string | null) => (
    <InfoItem label={t(`detail.${name}`)}>
      {value && <CodeText name={name} value={value} />}
    </InfoItem>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:[&>:last-child:nth-child(odd)]:col-span-2">
      {member.purgedAt && (
        <Card as="section" title={t('detail.purged')} className="lg:col-span-full">
          <InfoList>
            <InfoItem label={t('detail.purgedAt')}>{f.dateTime(member.purgedAt)}</InfoItem>
          </InfoList>
        </Card>
      )}
      {member.rejectedAt && (
        <Card as="section" title={t('detail.rejection')} className="lg:col-span-full">
          <InfoList>
            <InfoItem label={t('detail.rejectedAt')}>{f.dateTime(member.rejectedAt)}</InfoItem>
            <InfoItem label={t('detail.rejectedReason')}>
              {member.rejectedReason && (
                <span className="whitespace-pre-line">{member.rejectedReason}</span>
              )}
            </InfoItem>
          </InfoList>
        </Card>
      )}
      {member.suspendedAt && (
        <Card as="section" title={t('detail.suspension')} className="lg:col-span-full">
          <InfoList>
            <InfoItem label={t('detail.suspendedAt')}>{f.dateTime(member.suspendedAt)}</InfoItem>
            <InfoItem label={t('detail.suspendedUntil')}>
              {f.dateTime(member.suspendedUntil) || t('detail.noEndDate')}
            </InfoItem>
            <InfoItem label={t('detail.suspendedReason')}>
              {member.suspendedReason && (
                <span className="whitespace-pre-line">{member.suspendedReason}</span>
              )}
            </InfoItem>
          </InfoList>
        </Card>
      )}
      <Card as="section" title={t('detail.account')}>
        <InfoList>
          <InfoItem label={t('field.name')}>
            {revealName && summary.name ? (
              <MemberName {...summary}>
                {(_, button, shownName) => (
                  <span className="flex flex-wrap items-center gap-2">
                    {shownName ?? account.name}
                    {button}
                  </span>
                )}
              </MemberName>
            ) : (
              account.name
            )}
          </InfoItem>
          <InfoItem label={t('detail.email')}>{account.email}</InfoItem>
          <InfoItem label={t('detail.phoneNumber')}>{account.phoneNumber}</InfoItem>
          <InfoItem label={t('detail.region')}>
            {[account.city, account.district].filter(Boolean).join(' ')}
          </InfoItem>
          <InfoItem label={t('detail.loginProvider')}>
            {account.loginProvider &&
              t(`loginProvider.${account.loginProvider}`, { defaultValue: account.loginProvider })}
          </InfoItem>
          <InfoItem label={t('detail.marketing')}>
            {yesNo(account.agreements?.isMarketingAgreed ?? null)}
          </InfoItem>
          <InfoItem label={t('field.joinedAt')}>{f.dateTime(summary.joinedAt)}</InfoItem>
          <InfoItem label={t('field.lastLoginAt')}>{f.dateTime(summary.lastLoginAt)}</InfoItem>
          {summary.dormantAt && (
            <InfoItem label={t('detail.dormantAt')}>{f.dateTime(summary.dormantAt)}</InfoItem>
          )}
          {/* 요약 칸에 있는 값은 다시 두지 않는다 */}
          {!summaryShown && (
            <>
              <InfoItem label={t('field.lastAccessAt')}>
                {f.dateTime(summary.lastAccessAt ?? null)}
              </InfoItem>
              <InfoItem label={t('field.reportCount')}>
                {t('count', { value: f.number(summary.reportCount ?? 0) })}
              </InfoItem>
            </>
          )}
          {member.withdrawnAt && (
            <InfoItem label={t('detail.withdrawnAt')}>{f.dateTime(member.withdrawnAt)}</InfoItem>
          )}
        </InfoList>
      </Card>
      <Card as="section" title={t('detail.profile')}>
        <InfoList>
          <InfoItem label={t('field.gender')}>
            {info.gender && tc(`code.gender.${info.gender}`)}
          </InfoItem>
          <InfoItem label={t('detail.birthDate')}>
            {info.birthDate &&
              `${f.date(info.birthDate)} (${t('age', { value: getAge(info.birthDate) })})`}
          </InfoItem>
          <InfoItem label={t('detail.height')}>
            {info.height ? t('detail.cm', { value: info.height }) : null}
          </InfoItem>
          {codeItem('bodyType', info.bodyType)}
          {codeItem('mbti', info.mbti)}
          {codeItem('bloodType', info.bloodType)}
          {codeItem('religion', info.religion)}
        </InfoList>
      </Card>
      <Card as="section" title={t('detail.career')}>
        <InfoList>
          {codeItem('educationLevel', info.educationLevel)}
          <InfoItem label={t('detail.elementarySchool')}>{info.elementarySchool}</InfoItem>
          <InfoItem label={t('detail.middleSchool')}>{info.middleSchool}</InfoItem>
          <InfoItem label={t('detail.highSchool')}>{info.highSchool}</InfoItem>
          <InfoItem label={t('detail.university')}>{info.university}</InfoItem>
          <InfoItem label={t('detail.major')}>{info.major}</InfoItem>
          {codeItem('jobCategory', info.jobCategory)}
          <InfoItem label={t('detail.jobDetail')}>{info.jobDetail}</InfoItem>
          {codeItem('incomeRange', info.incomeRange)}
        </InfoList>
      </Card>
      <Card as="section" title={t('detail.life')}>
        <InfoList>
          <InfoItem label={t('detail.smoking')}>
            {habit(info.isSmoker, [
              info.smokingAmount ? t('detail.perDay', { value: info.smokingAmount }) : null,
              info.smokeType,
            ])}
          </InfoItem>
          <InfoItem label={t('detail.drinking')}>
            {habit(info.isDrinker, [
              info.drinkingAmount ? t('detail.bottle', { value: info.drinkingAmount }) : null,
              info.drinkingType,
            ])}
          </InfoItem>
          {codeItem('maritalStatus', info.maritalStatus)}
          <InfoItem label={t('detail.hasChildren')}>{yesNo(info.hasChildren)}</InfoItem>
          {codeItem('marriagePlan', info.marriagePlan)}
          {codeItem('siblingOrder', info.siblingOrder)}
          <InfoItem label={t('detail.hobbies')}>
            {info.hobbies.length > 0 ? (
              <span className="flex flex-wrap gap-1">
                {info.hobbies.map((hobby) => (
                  <Badge key={hobby} variant="neutral">
                    <CodeText name="hobby" value={hobby} />
                  </Badge>
                ))}
              </span>
            ) : null}
          </InfoItem>
        </InfoList>
      </Card>
      {info.introductions.length > 0 && (
        <Card as="section" title={t('detail.introductions')} className="lg:col-span-full">
          <div className="flex flex-col gap-4 text-sm">
            {info.introductions.map(({ title, content }, index) => (
              <div key={index}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 break-words whitespace-pre-line">{content}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
      {images.length > 0 && (
        <Card as="section" title={t('detail.photos')} className="lg:col-span-full">
          {compareIdPhoto && idPhotos.length > 0 ? (
            // 증명사진을 따로 두고 다른 사진과 나란히 비교한다
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
              <div>
                <h3 className="mb-2 text-sm font-semibold">{t('detail.idPhoto')}</h3>
                {photoList(idPhotos, 'grid gap-3')}
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold">{t('detail.otherPhotos')}</h3>
                {photoList(otherPhotos, 'grid grid-cols-2 gap-3 lg:grid-cols-3')}
              </div>
            </div>
          ) : (
            photoList(images, 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5')
          )}
        </Card>
      )}
    </div>
  );
}
