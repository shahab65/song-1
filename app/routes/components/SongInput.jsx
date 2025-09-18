import { InlineStack, TextField, Button } from '@shopify/polaris';
import { useState, useCallback } from 'react';
import { PlayIcon } from '@shopify/polaris-icons';

function SongInput({ value, onChange, name }) {
    const onInputChange = (value) => {
        onChange(value);
    }

    const onPlaySong = () => {
        const audio = new Audio(value);
        audio.play();
    }
    return (
        <div style={{ display: 'flex' }}>

            <TextField
                name={name}
                label="Song url"
                value={value}
                onChange={onInputChange}
                selectTextOnFocus
                autoComplete="off"
                helpText="You can upload a song on your favorite hosting service and use the url here."
                connectedRight={<Button icon={PlayIcon} accessibilityLabel="Add theme" onClick={onPlaySong} />}
            />


        </div>
    );
}

export default SongInput;