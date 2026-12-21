import { type FunnelInterview, getFunnel } from './funnel';

const build = (
  status: FunnelInterview['status'],
  ...types: FunnelInterview['steps'][number]['type'][]
): FunnelInterview => ({ status, steps: types.map((type) => ({ type })) });

describe('getFunnel', () => {
  it('puts every application in exactly one stage', () => {
    const funnel = getFunnel([
      build('applied'),
      build('applied', 'follow_up'),
      build('applied', 'interview'),
      build('active'),
      build('stand_by'),
      build('offer'),
      build('accepted'),
      build('not_interested', 'interview', 'offer'),
      build('rejected'),
      build('ghosted'),
    ]);

    expect(funnel.stages).toEqual({
      no_response: 3,
      in_process: 2,
      offers: 3,
      closed: 2,
    });
    expect(funnel.total).toBe(10);
    expect(funnel.responseRate).toBe(0.6);
    expect(funnel.offerRate).toBe(0.3);
  });

  it('has no rates to divide without applications', () => {
    expect(getFunnel([])).toMatchObject({ responseRate: 0, offerRate: 0 });
  });
});
