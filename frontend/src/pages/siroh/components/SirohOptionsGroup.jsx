/* ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
   siroh/SirohOptionsGroup.jsx
   Grupo de opciones repetido en SirohForm: titulo + CbGrid + items
   (checkbox, radio o variantes con imagen).
   ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++ */

import {
  CbGrid,
  CheckItem,
  RadioItem,
  SectionTitle,
  SubTitle,
} from "../../../shared/components/formPrimitives";
import { ImgCheckItem, ImgRadioItem } from "./helpers";

const ITEM_COMPONENTS = {
  check: CheckItem,
  radio: RadioItem,
  imageCheck: ImgCheckItem,
  imageRadio: ImgRadioItem,
};

const TITLE_COMPONENTS = {
  subtitle: SubTitle,
  section: SectionTitle,
};

export const SirohOptionsGroup = ({
  title,
  items,
  kind = "check",
  titleKind = "subtitle",
  itemProps,
  children,
}) => {
  const Item = ITEM_COMPONENTS[kind] ?? CheckItem;
  const Title = TITLE_COMPONENTS[titleKind] ?? SubTitle;

  return (
    <>
      <Title>{title}</Title>
      <CbGrid>
        {items.map((option) => (
          <Item
            key={option.id}
            {...option}
            {...(itemProps ? itemProps(option) : {})}
          />
        ))}
        {children}
      </CbGrid>
    </>
  );
};
