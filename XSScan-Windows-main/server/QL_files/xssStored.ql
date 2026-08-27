/**
 * @name Stored cross-site scripting
 * @description Using uncontrolled stored values in HTML allows for
 *              a stored cross-site scripting vulnerability.
 * @kind path-problem
 * @problem.severity error
 * @security-severity 6.1
 * @precision high
 * @id stored-xss
 * @tags security
 *       cwe-079
 *       cwe-116
 * @recommendations ensure that data sent to the browser with the purpose of being displayed literally is not going to be interpreted by the browser as mark-up.
 */

import javascript
import semmle.javascript.security.dataflow.StoredXssQuery
import DataFlow::PathGraph

from Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink.getNode(), source, sink, "Stored cross-site scripting vulnerability due to $@.",
  source.getNode(), "stored value"
