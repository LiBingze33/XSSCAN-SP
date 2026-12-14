/**
 * @name Bad HTML filtering regexp
 * @description Matching HTML tags using regular expressions is hard to do right, and can easily lead to security issues.
 * @kind problem
 * @problem.severity warning
 * @security-severity 7.8
 * @precision high
 * @id bad-tag-filter
 * @tags correctness
 *       security
 *       cwe-020
 *       cwe-080
 *       cwe-116
 *       cwe-184
 *       cwe-185
 *       cwe-186
 * @recommendations Use a well-tested sanitization or parser library if at all possible. These libraries are much more likely to handle corner cases correctly than a custom implementation.
 */

import semmle.javascript.security.BadTagFilterQuery

from HtmlMatchingRegExp regexp, string msg
where msg = min(string m | isBadRegexpFilter(regexp, m) | m order by m.length(), m)
select regexp, msg
