var Embed = Quill.import('blots/block/embed');

class Divider extends Embed {
    static create(value) {
        let node = super.create(value);
        node.setAttribute('style', "height: 0px; margin-top: 0.5em 0; border-width; 1px; border-style: solid none none none;");
        return node;
    }
}

Divider.blotName = 'hr';
Divider.tagName = 'hr';
Quill.register(Divider, true);

var blotFormatter = {};
try {
    Quill.register('modules/blotFormatter', QuillBlotFormatter.default);
    blotFormatter = {
        blotFormatter: {}
    };
} catch (e) {
    console.warn("Tizzani.MudBlazor.HtmlEditor: quill-blot-formatter.min.js is not loaded. Image resizing will not be available. For more information, see https://github.com/Fandom-OSS/quill-blot-formatter");
}

export function createQuillInterop(dotNetRef, editorRef, toolbarRef, placeholder) {
    var quill = new Quill(editorRef, {
        modules: {
            toolbar: {
                container: toolbarRef
            },
            ...blotFormatter
        },
        placeholder: placeholder,
        theme: 'snow'
    });
    return new MudQuillInterop(dotNetRef, quill, editorRef, toolbarRef);
}

function debounce(func, delay) {
    let timeout;
    return function (...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    };
}

export class MudQuillInterop {
    /**
     * @param {Quill} quill
     * @param {Element} editorRef
     * @param {Element} toolbarRef
     */
    constructor(dotNetRef, quill, editorRef, toolbarRef) {
        quill.getModule('toolbar').addHandler('hr', this.insertDividerHandler);
        quill.on('text-change', debounce(this.textChangedHandler, 500));
        this.dotNetRef = dotNetRef;
        this.quill = quill;
        this.editorRef = editorRef;
        this.toolbarRef = toolbarRef;
    }

    getText = () => {
        return this.quill.getText();
    };

    getHtml = () => {
        return this.quill.root.innerHTML;
    };

    setHtml = (html) => {
        const currentHtml = this.getHtml();
        if (currentHtml !== html) {
            this.quill.pasteHTML(html);
        }
    }

    insertDividerHandler = () => {
        const range = this.quill.getSelection();

        if (range) {
            this.quill.insertEmbed(range.index, "hr", "null");
        }
    };

    /**
     * 
     * @param {Delta} delta
     * @param {Delta} oldDelta
     * @param {any} source
     */
    textChangedHandler = (delta, oldDelta, source) => {
        if (source === 'user') {
            this.dotNetRef.invokeMethodAsync('HandleHtmlContentChanged', this.getHtml());
        }
    };
}