
'use client'

import { useState } from "react";

const LogoUpload = () => {
    const [logImg, setLogoImg] = useState<File | string>("");
    const logImgHander = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLogoImg(e.target.files?.[0] || "");
    };
    return (
        <>
            <div className="uploading-outer dark:bg-[var(--card-bg)] dark:text-white">
                <div className="uploadButton">
                    <input
                        className="uploadButton-input"
                        type="file"
                        name="attachments[]"
                        accept="image/*"
                        id="upload"
                        required
                        onChange={logImgHander}
                    />
                    <label
                        className="uploadButton-button ripple-effect dark:text-white"
                        htmlFor="upload"
                    >
                        {logImg !== "" && typeof logImg === 'object' ? logImg.name : "Browse Logo"}
                    </label>
                    <span className="uploadButton-file-name"></span>
                </div>
                <div className="text">
                    Max file size is 1MB, Minimum dimension: 330x300 And
                    Suitable files are .jpg & .png
                </div>
            </div>
        </>
    );
};

export default LogoUpload;
