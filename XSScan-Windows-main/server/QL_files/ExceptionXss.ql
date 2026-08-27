/**
 * @name Exception text reinterpreted as HTML
 * @description The uncustomised error page from an exception as HTML can lead to a cross-site scripting vulnerability.
 * @kind path-problem
 * @problem.severity warning
 * @security-severity 6.1
 * @precision high
 * @id xss-through-exception
 * @tags security
 *       cwe-079
 *       cwe-116
 * @recommendations It is recommended to create a customized page to handle error messages and direct all errors to that page.
 */

import javascript
import semmle.javascript.security.dataflow.ExceptionXssQuery
import DataFlow::PathGraph

from Configuration cfg, DataFlow::PathNode source, DataFlow::PathNode sink
where cfg.hasFlowPath(source, sink)
select sink.getNode(), source, sink,
  "$@ is reinterpreted as HTML without escaping meta-characters.", source.getNode(),
  source.getNode().(Source).getDescription()
