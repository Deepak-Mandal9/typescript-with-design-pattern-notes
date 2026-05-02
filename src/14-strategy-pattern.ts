interface JobListing {
  id: string;
  title: string;
  postedAt: Date;
  salaryLPA: number;      // salary in lakhs per annum
  matchScore: number;     // 0-100 keyword relevance
}

// ── Interface ─────────────────────────────────────────────
interface RankingStrategy {
  rank(listings: JobListing[]): JobListing[];
}

// ── Three strategies — stateless, each with its comparator ─
class RelevanceStrategy implements RankingStrategy {
  rank(listings: JobListing[]): JobListing[] {
    return [...listings].sort((a, b) => b.matchScore - a.matchScore);
  }
}

class RecencyStrategy implements RankingStrategy {
  rank(listings: JobListing[]): JobListing[] {
    return [...listings].sort(
      (a, b) => b.postedAt.getTime() - a.postedAt.getTime()
    );
  }
}

class SalaryStrategy implements RankingStrategy {
  rank(listings: JobListing[]): JobListing[] {
    return [...listings].sort((a, b) => b.salaryLPA - a.salaryLPA);
  }
}

// ── Service — holds strategy, can swap at runtime ─────────
class JobSearchService {
  constructor(private strategy: RankingStrategy) {}

  setStrategy(strategy: RankingStrategy): void {
    this.strategy = strategy;
    console.log(`[Search] Strategy changed to: ${strategy.constructor.name}`);
  }

  search(listings: JobListing[]): JobListing[] {
    return this.strategy.rank(listings);
  }
}

// ── Sample data ───────────────────────────────────────────
const jobs: JobListing[] = [
  { id: '1', title: 'SDE-1',        postedAt: new Date('2025-01-10'), salaryLPA: 12, matchScore: 85 },
  { id: '2', title: 'Backend Eng',  postedAt: new Date('2025-01-20'), salaryLPA: 22, matchScore: 60 },
  { id: '3', title: 'Tech Lead',    postedAt: new Date('2025-01-05'), salaryLPA: 35, matchScore: 72 },
];

// ── Usage — same service, strategy swapped at runtime ─────
const searchService = new JobSearchService(new RelevanceStrategy());

const byRelevance = searchService.search(jobs);
console.log('By relevance:', byRelevance.map(j => `${j.title}(${j.matchScore})`));
// SDE-1(85), Tech Lead(72), Backend Eng(60)

searchService.setStrategy(new SalaryStrategy());
const bySalary = searchService.search(jobs);
console.log('By salary:', bySalary.map(j => `${j.title}(₹${j.salaryLPA}L)`));
// Tech Lead(₹35L), Backend Eng(₹22L), SDE-1(₹12L)

searchService.setStrategy(new RecencyStrategy());
const byRecency = searchService.search(jobs);
console.log('By recency:', byRecency.map(j => j.title));
// Backend Eng, SDE-1, Tech Lead
    
//Notice strategy is private not private readonly — because setStrategy() reassigns it at runtime. readonly would prevent that reassignment and TypeScript would error. This is an important distinction: readonly means "set once at construction time." Strategy needs to be mutable by design.
