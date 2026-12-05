import genai from 'ti.genai';

const win = Ti.UI.createWindow({ layout: 'vertical' });
const tf = Ti.UI.createTextArea({
	width: 300,
	height: 100,
	value: 'The praject is compleet but needs too be reviewd',
	font: { fontSize: 14 }
});
const btnProofread = Ti.UI.createButton({ title: 'proofread' });
const picker = Ti.UI.createPicker({});
const btnRewrite = Ti.UI.createButton({ title: 'rewrite' });
const btnSummarize = Ti.UI.createButton({ title: 'summarize' });
const btnPrompt = Ti.UI.createButton({ title: 'prompt' });
const status = Ti.UI.createLabel({ text: '-', left: 10, right: 10 });
const label = Ti.UI.createLabel({ text: '-', left: 10, right: 10 });
win.add([tf, btnProofread, picker, btnRewrite, btnSummarize, btnPrompt, status, label]);

let outputType = genai.ELABORATE;
picker.add([
	Ti.UI.createPickerRow({ outputType: genai.ELABORATE, title: 'ELABORATE' }),
	Ti.UI.createPickerRow({ outputType: genai.PROFESSIONAL, title: 'PROFESSIONAL' }),
	Ti.UI.createPickerRow({ outputType: genai.SHORTEN, title: 'SHORTEN' }),
	Ti.UI.createPickerRow({ outputType: genai.FRIENDLY, title: 'FRIENDLY' }),
	Ti.UI.createPickerRow({ outputType: genai.EMOJIFY, title: 'EMOJIFY' }),
	Ti.UI.createPickerRow({ outputType: genai.REPHRASE, title: 'REPHRASE' })
]);
picker.addEventListener('change', function (e) {
	outputType = e.row.outputType;
});

function start(title) {
	label.text = '';
	status.text = title + ' ...';
}

btnProofread.addEventListener('click', function () {
	start('proofread');
	genai.proofread({
		text: tf.value
	});
});

btnRewrite.addEventListener('click', function () {
	start('rewrite');
	genai.rewrite({
		text: tf.value,
		outputType: outputType
	});
});

btnSummarize.addEventListener('click', function () {
	start('summarize');
	genai.summarize({
		text: tf.value,
		outputType: genai.THREE_BULLETS
	});
});

btnPrompt.addEventListener('click', function () {
	start('prompt');
	genai.prompt({
		text: tf.value,
		streaming: true
	});
});

// Each chunk contains only the new text.
genai.addEventListener('streamChunk', function (e) {
	label.text += e.text;
});

// The complete text arrives when the operation ends.
genai.addEventListener('success', function (e) {
	status.text = e.operation + ' done';
	label.text = e.text;
});

genai.addEventListener('error', function (e) {
	status.text = e.operation + ' error: ' + e.error;
});

genai.addEventListener('statusChange', function (e) {
	status.text = e.operation + ': ' + e.statusName;
});

genai.addEventListener('downloadProgress', function (e) {
	if (e.progress !== undefined) {
		status.text = 'Model download: ' + Math.round(e.progress * 100) + '%';
	}
});

win.addEventListener('close', function () {
	genai.cleanup();
});

win.open();
