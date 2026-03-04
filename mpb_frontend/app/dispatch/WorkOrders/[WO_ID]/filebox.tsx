export default function FileInput() {
    return (
        <fieldset className="fieldset px-4 ">
            <legend className="fieldset-legend text-black text-left ">Upload an image</legend>
            <input type="file" className="file-input  bg-white border-gray-800 w-full " />
            <label className="label">Max size 2Mb</label>
        </fieldset>
    )
}