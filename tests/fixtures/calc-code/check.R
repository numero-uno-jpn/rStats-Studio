# Runs the R code that write-r.mjs wrote and compares it with the values of the app: Rscript check.R <folder> <part> <parts>
# OK, DIFF (a number of the app is not in the result of R within 1e-4) or FAIL (the code stops).
args <- commandArgs(TRUE)
folders <- list.dirs(args[1], recursive = FALSE)
folders <- folders[(seq_along(folders) - 1) %% as.integer(args[3]) == as.integer(args[2])]
numbers <- function(x, depth = 0) {
  if (is.numeric(x)) return(as.numeric(x))
  if (isS4(x)) {
    s <- tryCatch(summary(x), error = function(e) NULL)
    return(c(numbers(as.list(s), depth + 1), unlist(tryCatch(list(lme4::fixef(x), fitted(x), residuals(x), lme4::getME(x, "devcomp")$cmp, suppressWarnings(deviance(x, REML = FALSE))), error = function(e) NULL))))
  }
  if (is.list(x) && depth < 5) return(unlist(lapply(unclass(x), numbers, depth + 1), use.names = FALSE))
  NULL
}
# What R shows only in the summary, or as a table, counts as well.
everything <- function(x) c(
  numbers(x), numbers(tryCatch(summary(x), error = function(e) NULL)), numbers(tryCatch(as.data.frame(x), error = function(e) NULL)),
  numbers(tryCatch(as.data.frame(summary(x, infer = TRUE)), error = function(e) NULL)),
  tryCatch(as.numeric(c(logLik(x), AIC(x), deviance(x))), error = function(e) NULL)
)
own <- c(ls(), "own", "folder")
for (folder in folders) {
  rm(list = setdiff(ls(), own))
  id <- basename(folder)
  env <- globalenv() # as for a reader: some functions look for the variables there
  old <- setwd(folder)
  failed <- tryCatch({
    invisible(capture.output(suppressWarnings(suppressMessages(source("code.R", local = FALSE, encoding = "UTF-8"))))); NULL
  }, error = function(e) conditionMessage(e))
  setwd(old)
  if (!is.null(failed)) { cat("FAIL", id, substr(gsub("\\s+", " ", failed), 1, 220), "\n"); next }
  expected <- jsonlite::fromJSON(file.path(folder, "expected.json"), simplifyVector = FALSE)
  for (one in expected) {
    there <- suppressWarnings(suppressMessages(everything(get(one$name, envir = env))))
    there <- there[is.finite(there)]
    # Of several calls of one function, the one that fits best.
    lost <- lapply(one$values, function(values) {
      bad <- Filter(function(key) {
        wanted <- unlist(values[[key]])
        !all(vapply(wanted, function(x) any(abs(abs(there) - abs(x)) <= 1e-4 * abs(x) + 1e-8) || any(abs(there - x) < 1e-8), TRUE))
      }, names(values))
      c(length(values), bad)
    })
    if (!length(lost)) { cat("EMPTY", id, one$name, one$fn, "\n"); next }
    best <- lost[[which.min(lengths(lost))]]
    if (length(best) > 1) cat("DIFF", id, one$name, one$fn, length(best) - 1, "of", best[1], paste(head(best[-1], 6), collapse = " "), "\n")
    else cat("OK", id, one$name, one$fn, best[1], "\n")
  }
}
