import { PageContent, PageHeader, PageShell } from '../components/layout'

export default function My() {
  return (
    <PageShell>
      <PageHeader title="마이" />
      <PageContent className="mt-10 text-center">
        <p className="text-gray-600 font-semibold">마이 페이지를 준비 중입니다.</p>
      </PageContent>
    </PageShell>
  )
}
