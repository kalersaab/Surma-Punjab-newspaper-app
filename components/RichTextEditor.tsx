'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import NextImage from 'next/image';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import FontFamily from '@tiptap/extension-font-family';
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Image as ImageIcon,
  Quote,
  Code,
  Minus,
  Undo,
  Redo,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

interface ToolbarButtonProps {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  title: string;
  icon: React.ReactNode;
}

const toolbarButtonClasses = (active?: boolean, className?: string) =>
  cn(
    'inline-flex items-center justify-center rounded-md text-sm font-medium transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600',
    'disabled:pointer-events-none disabled:opacity-50',
    'h-9 w-9',
    'border border-transparent',
    active
      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm border-zinc-900 dark:border-zinc-100'
      : 'bg-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100',
    className
  );

const ToolbarButton = ({ onClick, disabled, active, title, icon }: ToolbarButtonProps) => (
  <button
    onClick={onClick}
    onMouseDown={(event) => event.preventDefault()}
    disabled={disabled}
    title={title}
    type="button"
    className={toolbarButtonClasses(active)}
  >
    {icon}
  </button>
);

const fieldClasses =
  'h-9 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-50';

const primaryButtonClasses =
  'inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:pointer-events-none disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200';

const ghostButtonClasses =
  'inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:pointer-events-none disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';

const iconButtonClasses =
  'inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';

const normalizeUrl = (raw: string): string | null => {
  const value = raw.trim();
  if (!value) return null;

  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value)) return value;
  if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(value)) return `https://${value}`;

  return null;
};

const Separator = () => (
  <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-700" />
);

const DEFAULT_FONT = 'default';

const FONT_FAMILIES = [
  { label: 'Default', value: DEFAULT_FONT },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Courier New', value: '"Courier New", monospace' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Comic Sans', value: '"Comic Sans MS", cursive' },
  { label: 'Impact', value: 'Impact, sans-serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
];

const RichTextEditor = ({
  content,
  onChange,
  placeholder = 'Start writing your article...',
}: RichTextEditorProps) => {
  const [initialContent] = useState(content);

  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const [imageOpen, setImageOpen] = useState(false);
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageError, setImageError] = useState<string | null>(null);

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          HTMLAttributes: {
            class: 'text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-300',
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      FontFamily.configure({
        types: ['textStyle'],
      }),
    ],
    [placeholder],
  );

  const editorProps = useMemo(
    () => ({
      attributes: {
        class: 'prose prose-zinc dark:prose-invert max-w-none min-h-[400px] focus:outline-none p-5',
      },
    }),
    [],
  );

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions,
    content: initialContent,
    editorProps,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (content === editor.getHTML()) return;

    editor.commands.setContent(content, { emitUpdate: false });
  }, [content, editor]);

  const getCurrentFontFamily = () => {
    if (!editor) return DEFAULT_FONT;
    return editor.getAttributes('textStyle').fontFamily || DEFAULT_FONT;
  };

  if (!editor) {
    return null;
  }

  const existingLink = (editor.getAttributes('link').href as string | undefined) ?? '';

  const handleLinkOpenChange = (open: boolean) => {
    setLinkOpen(open);
    if (open) {
      setLinkUrl(existingLink);
      setLinkError(null);
    }
  };

  const applyLink = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const href = normalizeUrl(linkUrl);
    if (!href) {
      setLinkError('Enter a valid URL, e.g. https://example.com');
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    setLinkOpen(false);
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setLinkOpen(false);
  };

  const handleImageOpenChange = (open: boolean) => {
    setImageOpen(open);
    if (open) {
      setImageMode('url');
      setImageUrl('');
      setImageAlt('');
      setImagePreview('');
      setImageError(null);
    }
  };

  const switchImageMode = (mode: 'url' | 'upload') => {
    setImageMode(mode);
    setImageError(null);

    if (mode === 'url' && imageUrl.startsWith('data:')) {
      setImageUrl('');
      setImagePreview('');
    }
  };

  const handleImageFile = (file: File | null | undefined) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image must be smaller than 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setImageError('Could not read that file.');
        return;
      }

      setImagePreview(result);
      setImageUrl(result);
      setImageAlt((alt) => alt || file.name.replace(/\.[^.]+$/, ''));
      setImageError(null);
    };
    reader.onerror = () => setImageError('Could not read that file.');
    reader.readAsDataURL(file);
  };

  const insertImage = () => {
    const src = imageUrl.trim();

    if (!src) {
      setImageError('Add an image URL or upload a file.');
      return;
    }

    if (!src.startsWith('data:') && !normalizeUrl(src)) {
      setImageError('Enter a valid image URL, e.g. https://example.com/image.jpg');
      return;
    }

    editor.chain().focus().setImage({ src, alt: imageAlt.trim() || undefined }).run();
    setImageOpen(false);
  };

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-2">
        <Select
          value={getCurrentFontFamily()}
          onValueChange={(value) => {
            if (value === DEFAULT_FONT) {
              editor.chain().focus().unsetFontFamily().run();
            } else {
              editor.chain().focus().setFontFamily(value).run();
            }
          }}
        >
          <SelectTrigger className={cn(
            "w-[180px] h-9 transition-all duration-200",
            getCurrentFontFamily() !== DEFAULT_FONT
              ? "border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900 font-medium"
              : ""
          )}>
            <SelectValue placeholder="Font family">
              {FONT_FAMILIES.find(f => f.value === getCurrentFontFamily())?.label || 'Default'}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {FONT_FAMILIES.map((font) => (
              <SelectItem
                key={font.value}
                value={font.value}
                style={{ fontFamily: font.value === DEFAULT_FONT ? undefined : font.value }}
                className="cursor-pointer"
              >
                {font.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
          icon={<Bold className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
          icon={<Italic className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={!editor.can().chain().focus().toggleUnderline().run()}
          active={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
          icon={<UnderlineIcon className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          active={editor.isActive('strike')}
          title="Strikethrough"
          icon={<Strikethrough className="h-4 w-4" />}
        />

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          active={editor.isActive('heading', { level: 1 })}
          title="Heading 1"
          icon={<Heading1 className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
          icon={<Heading2 className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
          icon={<Heading3 className="h-4 w-4" />}
        />

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet List"
          icon={<List className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Numbered List"
          icon={<ListOrdered className="h-4 w-4" />}
        />

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          active={editor.isActive({ textAlign: 'left' })}
          title="Align Left"
          icon={<AlignLeft className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          active={editor.isActive({ textAlign: 'center' })}
          title="Align Center"
          icon={<AlignCenter className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          active={editor.isActive({ textAlign: 'right' })}
          title="Align Right"
          icon={<AlignRight className="h-4 w-4" />}
        />

        <Separator />

        <Popover open={linkOpen} onOpenChange={handleLinkOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              title="Insert Link"
              onMouseDown={(event) => event.preventDefault()}
              className={toolbarButtonClasses(editor.isActive('link'))}
            >
              <Link2 className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              editor.commands.focus();
            }}
          >
            <form onSubmit={applyLink} className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="rte-link-url" className="text-sm font-medium">
                  Link URL
                </label>
                <input
                  id="rte-link-url"
                  autoFocus
                  value={linkUrl}
                  onChange={(event) => {
                    setLinkUrl(event.target.value);
                    setLinkError(null);
                  }}
                  placeholder="https://example.com"
                  className={fieldClasses}
                />
                {linkError && <p className="text-xs text-red-500">{linkError}</p>}
              </div>

              <div className="flex items-center justify-between gap-2">
                {existingLink ? (
                  <button
                    type="button"
                    onClick={removeLink}
                    className={cn(
                      ghostButtonClasses,
                      'text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40 dark:hover:text-red-300'
                    )}
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLinkOpen(false)}
                    className={ghostButtonClasses}
                  >
                    Cancel
                  </button>
                  <button type="submit" className={primaryButtonClasses}>
                    {existingLink ? 'Update' : 'Add link'}
                  </button>
                </div>
              </div>
            </form>
          </PopoverContent>
        </Popover>

        <Popover open={imageOpen} onOpenChange={handleImageOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              title="Insert Image"
              onMouseDown={(event) => event.preventDefault()}
              className={toolbarButtonClasses(false)}
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              editor.commands.focus();
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Insert image</p>
                <button
                  type="button"
                  onClick={() => setImageOpen(false)}
                  className={iconButtonClasses}
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-md bg-zinc-100 p-1 dark:bg-zinc-800">
                {(['url', 'upload'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      switchImageMode(mode);
                    }}
                    className={cn(
                      'inline-flex h-8 items-center justify-center gap-1.5 rounded text-xs font-medium transition-colors',
                      imageMode === mode
                        ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-100'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    )}
                  >
                    {mode === 'url' ? (
                      <Link2 className="h-3.5 w-3.5" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {mode === 'url' ? 'From URL' : 'Upload'}
                  </button>
                ))}
              </div>

              {imageMode === 'url' ? (
                <input
                  autoFocus
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    setImagePreview('');
                    setImageError(null);
                  }}
                  placeholder="https://example.com/image.jpg"
                  className={fieldClasses}
                />
              ) : (
                <div className="space-y-1.5">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => handleImageFile(event.target.files?.[0])}
                    className="block w-full cursor-pointer rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 file:mr-3 file:rounded file:border-0 file:bg-zinc-900 file:px-2.5 file:py-1.5 file:text-xs file:font-medium file:text-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:file:bg-zinc-100 dark:file:text-zinc-900"
                  />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    PNG, JPG, GIF or WebP up to 5 MB.
                  </p>
                </div>
              )}

              {imagePreview && (
                <NextImage
                  src={imagePreview}
                  alt="Selected preview"
                  width={600}
                  height={300}
                  unoptimized
                  className="max-h-36 w-full rounded-md border border-zinc-200 object-cover dark:border-zinc-800"
                />
              )}

              <input
                value={imageAlt}
                onChange={(event) => setImageAlt(event.target.value)}
                placeholder="Alt text (optional)"
                className={fieldClasses}
              />

              {imageError && <p className="text-xs text-red-500">{imageError}</p>}

              <button
                type="button"
                onClick={insertImage}
                disabled={!imageUrl.trim()}
                className={cn(primaryButtonClasses, 'w-full')}
              >
                Insert image
              </button>
            </div>
          </PopoverContent>
        </Popover>

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          title="Quote"
          icon={<Quote className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive('codeBlock')}
          title="Code Block"
          icon={<Code className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
          icon={<Minus className="h-4 w-4" />}
        />

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          title="Undo (Ctrl+Z)"
          icon={<Undo className="h-4 w-4" />}
        />
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          title="Redo (Ctrl+Shift+Z)"
          icon={<Redo className="h-4 w-4" />}
        />
      </div>

      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
