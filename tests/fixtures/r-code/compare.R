# Runs every generated R file; prints errors, and compares numbers with those of the engine.
args <- commandArgs(TRUE); dir <- args[1]; part <- as.integer(args[2]); parts <- as.integer(args[3])
files <- list.files(dir, "\\.R$", full.names = TRUE); files <- files[seq_along(files) %% parts == part]
suppressPackageStartupMessages(library(jsonlite))
nums <- function(x, depth = 0) {
  if (depth > 4) return(numeric())
  if (is.function(x) || is.environment(x) || is.language(x)) return(numeric())
  if (is.numeric(x)) return(as.numeric(x)[seq_len(min(length(x), 400))])
  if (is.factor(x) || is.character(x) || is.logical(x)) return(numeric())
  if (isS4(x)) return(tryCatch(as.numeric(coef(summary(x))), error = function(e) numeric()))
  if (is.list(x)) return(unlist(lapply(unclass(x), nums, depth + 1), use.names = FALSE))
  numeric()
}
flat <- function(x) suppressWarnings(as.numeric(unlist(x, use.names = FALSE)))
KEYS <- c("statistic","pValue","coefficients","estimate","fixef","value","sdev","TE.common","TE.random","aic","AIC","loglik","stat","chisq","upper.random","mean","w","tau2","theta","zeta","SE","lowerCL","xIntercept","scaling","height","seasonal","ratio","df")
for (f in files) {
  id <- sub("\\.R$", "", basename(f)); lines <- readLines(f, encoding = "UTF-8")
  env <- new.env()
  json <- tryCatch(fromJSON(sub("\\.R$", ".json", f), simplifyVector = TRUE, simplifyDataFrame = FALSE), error = function(e) NULL)
  ex <- parse(text = lines, encoding = "UTF-8", keep.source = TRUE)
  for (e in as.list(ex)) {
    isassign <- is.call(e) && identical(e[[1]], as.name("<-"))
    v <- tryCatch(suppressWarnings(suppressMessages({ sink(nullfile()); r <- eval(e, env); sink(); r })), error = function(err) { sink(); cat("ERR ", id, ": ", substr(paste(deparse(e), collapse = " "), 1, 150), " => ", conditionMessage(err), "\n", sep = ""); NULL })
    if (!isassign || is.null(v) || !is.name(e[[2]]) || as.character(e[[2]]) %in% c("data") || grepl("^d[0-9]+$", as.character(e[[2]])) || is.null(json)) next
    fn <- as.character(e[[2]])
    have <- nums(v); if (is.call(e[[3]])) have <- c(have, nums(tryCatch(suppressWarnings(unclass(summary(v))), error = function(e) NULL)), if (inherits(v, "data.frame")) unlist(Filter(is.numeric, as.data.frame(v))))
    if (inherits(v, "emmGrid") || inherits(v, "summary_emm")) have <- c(have, nums(as.data.frame(summary(v, infer = c(TRUE, TRUE)))))
    have <- have[is.finite(have)]
    item <- json[[fn]]; want <- if (is.null(item)) NULL else as.numeric(unlist(item$value)); if (!length(want)) { cat("NONE ", id, " ", fn, "\n", sep = ""); next }
    best <- mean(sapply(want, function(w) any(abs(abs(have) - abs(w)) <= 1e-3 * max(abs(w), 1e-3))))
    cat(if (best >= 0.9) "SAME " else "LOW  ", id, " ", fn, " ", item$name, " ", round(best, 2), if (best < 0.9) paste0(" want ", paste(signif(want[1:min(6,length(want))], 5), collapse = " "), " | have ", paste(signif(head(have, 8), 5), collapse = " ")), "\n", sep = "")
  }
}
