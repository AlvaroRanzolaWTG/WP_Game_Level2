var fso = new ActiveXObject("Scripting.FileSystemObject");
var srcFolder = fso.GetFolder("src");
var srcFiles = new Enumerator(srcFolder.Files);
var srcFile;
var sourceText;
var textFile;

for (; !srcFiles.atEnd(); srcFiles.moveNext()) {
  srcFile = srcFiles.item();
  if (fso.GetExtensionName(srcFile.Name).toLowerCase() === "js") {
    textFile = fso.OpenTextFile(srcFile.Path, 1, false);
    sourceText = textFile.ReadAll();
    textFile.Close();
    eval(sourceText);
  }
}

textFile = fso.OpenTextFile("tests\\tests.js", 1, false);
sourceText = textFile.ReadAll();
textFile.Close();
eval(sourceText);

function displayValue(value) {
  if (typeof value === "string") {
    return "\"" + value + "\"";
  }
  if (value === null) {
    return "null";
  }
  return String(value);
}

var passed = 0;
var failed = 0;
var errored = 0;
var i;
var testCase;
var testError;

for (i = 0; i < registeredTests.length; i += 1) {
  testCase = registeredTests[i];
  try {
    testCase.run();
    passed += 1;
    WScript.Echo("PASS " + (i + 1) + " " + testCase.name);
  } catch (testError) {
    if (testError && testError.isAssertionFailure === true) {
      failed += 1;
      WScript.Echo("FAIL " + (i + 1) + " " + testCase.name + ": expected " + displayValue(testError.expected) + ", actual " + displayValue(testError.actual));
    } else {
      errored += 1;
      WScript.Echo("ERROR " + (i + 1) + " " + testCase.name + ": " + (testError && testError.message ? testError.message : String(testError)));
    }
  }
}

WScript.Echo(passed + " passed, " + failed + " failed, " + errored + " errored");
WScript.Quit(failed + errored > 0 ? 1 : 0);
