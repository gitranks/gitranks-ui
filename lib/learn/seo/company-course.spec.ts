import { describe, expect, it } from 'vitest';

import { companyCourseTitleOf, companyLessonTitleOf, courseCompanyNameOf } from './company-course';

describe("a company's own course in a results page", () => {
  it('names the company its course is about, and none for any other course', () => {
    expect(courseCompanyNameOf({ kind: 'COMPANY', name: 'Interviewing at Palo Alto Networks' })).toBe(
      'Palo Alto Networks',
    );
    expect(courseCompanyNameOf({ kind: 'COMPANY', name: 'Something else' })).toBeNull();
    expect(courseCompanyNameOf({ kind: 'TOPIC', name: 'Interviewing at Northwind' })).toBeNull();
    expect(courseCompanyNameOf(null)).toBeNull();
  });

  it('ends the course with what it holds, as far as it is shown whole', () => {
    expect(companyCourseTitleOf('Interviewing at Northwind')).toEqual({
      absolute: 'Interviewing at Northwind: lessons for each interview round',
    });
    expect(companyCourseTitleOf('Interviewing at Palo Alto Networks')).toEqual({
      absolute: 'Interviewing at Palo Alto Networks: interview lessons',
    });
  });

  it("ends a lesson with the company's interview where it fits and the title does not name the company", () => {
    expect(companyLessonTitleOf('A brief that sounds simple', 'SpaceX')).toBe(
      'A brief that sounds simple · SpaceX interview',
    );
    expect(companyLessonTitleOf('The order of the steps can differ', 'Wells Fargo')).toEqual({
      absolute: 'The order of the steps can differ · Wells Fargo interview',
    });
    expect(companyLessonTitleOf("Uber's first coding interview", 'Uber')).toBe("Uber's first coding interview");
    const long = 'Agree on a first small piece that runs, then add the next';
    expect(companyLessonTitleOf(long, 'Wise')).toBe(long);
  });
});
